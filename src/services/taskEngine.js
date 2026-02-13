
import { supabase } from './supabaseClient';
import { awardXP } from './xpService';
import { XP_VALUES } from './xpService';
import { safeQuery } from '../utils/safeQuery';
import { logger } from './logger';

// Constants for Spaced Repetition (SM-2 Lite)
const REVISION_INTERVALS = [1, 3, 7, 14, 30]; // Days

// Fallback tasks when everything fails
const FALLBACK_TASKS = [
    { type: 'dsa', title: 'Solve 1 LeetCode Easy', xp: 50, completed: false },
    { type: 'quiz', title: 'Read System Design Article', xp: 20, completed: false }
];

export const generateDailyTasks = async (userId) => {
    try {
        logger.info('Generating daily tasks for user');
        const date = new Date().toISOString().split('T')[0];

        // 0. Check if tasks already exist for today
        const { data: existing } = await safeQuery(
            () => supabase.from('daily_tasks').select('tasks').eq('user_id', userId).eq('date', date).maybeSingle(),
            { fallback: null, label: 'Fetch existing daily tasks' }
        );

        if (existing && existing.tasks) {
            logger.info('Returning cached daily tasks from DB');
            return existing.tasks;
        }

        // 1. Fetch Profile, Settings, and Revisions in PARALLEL with timeout
        const [profileRes, settingsRes, revisionsRes] = await Promise.all([
            safeQuery(
                () => supabase.from('profiles').select('level, college_year, target_goal, active_roadmap_id').eq('id', userId).maybeSingle(),
                { fallback: null, label: 'Fetch profile for tasks' }
            ),
            safeQuery(
                () => supabase.from('user_settings').select('exam_break_enabled, preferred_task_time').eq('user_id', userId).maybeSingle(),
                { fallback: null, label: 'Fetch user settings' }
            ),
            safeQuery(
                () => supabase.from('user_questions').select('question_id').eq('user_id', userId).lte('next_revision_date', new Date().toISOString()).limit(2),
                { fallback: [], label: 'Fetch revisions' }
            )
        ]);

        const profile = profileRes.data;
        const settings = settingsRes.data;
        const revisions = revisionsRes.data;

        // 2. Exam Break Check
        if (settings?.exam_break_enabled) {
            const examTasks = generateExamModeTasks();
            await saveGeneratedTasks(userId, date, examTasks);
            return examTasks;
        }

        // 3. Fetch Roadmap Details (if active)
        let roadmapTask = null;
        if (profile?.active_roadmap_id) {
            try {
                // Fetch progress and roadmap steps
                const [progressRes, roadmapRes] = await Promise.all([
                    supabase.from('user_roadmap_progress').select('*').eq('user_id', userId).eq('roadmap_id', profile.active_roadmap_id).maybeSingle(),
                    supabase.from('roadmaps').select('steps').eq('id', profile.active_roadmap_id).single()
                ]);

                const progress = progressRes.data;
                const roadmap = roadmapRes.data;

                if (roadmap && roadmap.steps && Array.isArray(roadmap.steps)) {
                    let stepIndex = 0;
                    if (progress) {
                        stepIndex = progress.current_step_index || 0;
                    } else {
                        // Initialize if missing (should be done in onboarding, but safety net)
                        try {
                            await supabase.from('user_roadmap_progress').insert({
                                user_id: userId,
                                roadmap_id: profile.active_roadmap_id,
                                current_step_index: 0
                            });
                        } catch (e) {
                            // Ignore if already exists (race condition)
                        }
                    }

                    const currentStep = roadmap.steps[stepIndex];
                    if (currentStep) {
                        roadmapTask = {
                            type: 'roadmap',
                            title: `Roadmap: ${currentStep.title || 'Next Step'}`,
                            xp: currentStep.xp || XP_VALUES.PROJECT_STEP,
                            reference_id: currentStep.id || `step-${stepIndex}`,
                            metadata: { roadmap_id: profile.active_roadmap_id, step_index: stepIndex },
                            completed: false
                        };
                    } else {
                        // Roadmap complete?
                        roadmapTask = {
                            type: 'info',
                            title: 'Roadmap Complete! Select a new one.',
                            xp: 0,
                            completed: true
                        };
                    }
                }
            } catch (err) {
                logger.error('Failed to fetch roadmap task', err);
            }
        }

        // 4. Fetch ongoing project step (separate since it's optional)
        const { data: project } = await safeQuery(
            () => supabase.from('user_projects').select('project_id, current_step_index, projects(steps)').eq('user_id', userId).eq('status', 'in_progress').maybeSingle(),
            { fallback: null, label: 'Fetch active project' }
        );

        // 5. Build Task List
        const tasks = [];

        // Task A: Revision (if any)
        if (revisions && revisions.length > 0) {
            revisions.forEach(rev => {
                tasks.push({
                    type: 'rev',
                    title: `Revise: Question #${rev.question_id}`,
                    xp: XP_VALUES.DSA_SOLVE,
                    reference_id: rev.question_id,
                    completed: false
                });
            });
        }
        else {
            // If no revisions, give a generic DSA task
            tasks.push({
                type: 'dsa',
                title: 'Solve 1 Medium Array Problem',
                xp: XP_VALUES.DSA_SOLVE,
                completed: false
            });
        }

        // Task B: Roadmap Step (Highest Priority for Learning)
        if (roadmapTask) {
            tasks.push(roadmapTask);
        }
        // Fallback to Project if no Roadmap, or add as extra?
        // Let's add Project task if available, user can do both.
        else if (project && project.projects?.steps) {
            const step = project.projects.steps[project.current_step_index];
            if (step) {
                tasks.push({
                    type: 'project',
                    title: `Project: ${step.title}`,
                    xp: XP_VALUES.PROJECT_STEP,
                    reference_id: project.project_id,
                    completed: false
                });
            }
        }

        // Task C: Quiz / Learning (Micro task)
        const quizTopics = ['HashMaps', 'Arrays', 'Trees', 'Graphs', 'DP', 'Recursion', 'Bit Manipulation'];
        const randomTopic = quizTopics[Math.floor(Math.random() * quizTopics.length)];

        tasks.push({
            type: 'quiz',
            title: `Quick Concept Quiz: ${randomTopic}`,
            xp: 20,
            completed: false
        });

        // Save to DB (fire-and-forget)
        saveGeneratedTasks(userId, date, tasks).catch(err => logger.warn('Failed to save tasks:', err));

        logger.info(`Generated ${tasks.length} daily tasks`);
        return tasks;

    } catch (error) {
        logger.error('Task generation failed completely:', error);
        return FALLBACK_TASKS;
    }
};

const generateExamModeTasks = () => {
    return [
        {
            type: 'streak_keeper',
            title: 'Exam Mode: Keep Streak Alive (Login Only)',
            xp: 10,
            completed: true // Auto-completed on login
        }
    ];
};

const saveGeneratedTasks = async (userId, date, tasks) => {
    try {
        const { error } = await supabase.from('daily_tasks').insert({
            user_id: userId,
            date,
            tasks,
            total_count: tasks.length,
            completed_count: tasks.filter(t => t.completed).length
        });
        // Ignore duplicate key errors (tasks already exist for today)
        if (error && error.code !== '23505') {
            logger.warn('Save tasks error:', error);
        }
    } catch (err) {
        logger.error('Save tasks failed:', err);
    }
};

// Mark task as complete/incomplete and handle XP
export const markTaskComplete = async (userId, taskIndex, tasks) => {
    const newTasks = [...tasks];
    const task = newTasks[taskIndex];
    // task.completed is already toggled by UI before calling this

    // Handle Roadmap Progression
    if (task.type === 'roadmap' && task.completed && task.metadata) {
        // Find next step index
        // We optimistically advance progress in DB
        const { roadmap_id, step_index } = task.metadata;
        try {
            await supabase.from('user_roadmap_progress')
                .update({
                    current_step_index: step_index + 1,
                    last_updated_at: new Date()
                })
                .eq('user_id', userId)
                .eq('roadmap_id', roadmap_id);
        } catch (err) {
            console.error('Failed to update roadmap progress:', err);
        }
    }

    if (task.xp) {
        try {
            if (task.completed) {
                await awardXP(userId, task.xp, `task_complete:${task.type || 'general'}`);
            } else {
                // Reversal: Deduct XP (pass negative amount)
                await awardXP(userId, -task.xp, `task_undo:${task.type || 'general'}`);
            }
        } catch (err) {
            logger.error('Failed to update XP for task:', err);
        }
    }

    await updateDailyTasks(userId, newTasks);

    return newTasks;
};

// Update entire task list for a day (Add/Edit/Delete) using optimized Upsert
export const updateDailyTasks = async (userId, newTasks) => {
    try {
        const date = new Date().toISOString().split('T')[0];

        const { error } = await supabase
            .from('daily_tasks')
            .upsert({
                user_id: userId,
                date: date,
                tasks: newTasks,
                total_count: newTasks.length,
                completed_count: newTasks.filter(t => t.completed).length,
                day_status: 'pending' // Optional: keep status valid
            }, { onConflict: 'user_id, date' });

        if (error) throw error;
        return { success: true };
    } catch (error) {
        logger.error('Error updating tasks:', error);
        return { success: false, error };
    }
};
