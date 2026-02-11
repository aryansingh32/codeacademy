
import { supabase } from './supabaseClient';
import { awardXP } from './xpService';
import { XP_VALUES } from './xpService';

// Constants for Spaced Repetition (SM-2 Lite)
const REVISION_INTERVALS = [1, 3, 7, 14, 30]; // Days

export const generateDailyTasks = async (userId) => {
    try {
        // 0. Check if tasks already exist for today
        const date = new Date().toISOString().split('T')[0];
        const { data: existing } = await supabase
            .from('daily_tasks')
            .select('tasks')
            .eq('user_id', userId)
            .eq('date', date)
            .single();

        if (existing && existing.tasks) {
            return existing.tasks;
        }

        // 1. Fetch Profile, Settings, and Revisions in PARALLEL
        const [profileRes, settingsRes, revisionsRes] = await Promise.all([
            supabase
                .from('profiles')
                .select('level, college_year, target_goal')
                .eq('id', userId)
                .single(),
            supabase
                .from('user_settings')
                .select('exam_break_enabled, preferred_task_time')
                .eq('user_id', userId)
                .single(),
            supabase
                .from('user_questions')
                .select('question_id')
                .eq('user_id', userId)
                .lte('next_revision_date', new Date().toISOString())
                .limit(2)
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

        // 3. Fetch ongoing project step (separate since it's optional)
        const { data: project } = await supabase
            .from('user_projects')
            .select('project_id, current_step_index, projects(steps)')
            .eq('user_id', userId)
            .eq('status', 'in_progress')
            .single();

        // 4. Build Task List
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
            tasks.push({
                type: 'dsa',
                title: 'Solve 1 Medium Array Problem',
                xp: XP_VALUES.DSA_SOLVE,
                completed: false
            });
        }

        // Task B: Project Step
        if (project && project.projects?.steps) {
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
        tasks.push({
            type: 'quiz',
            title: 'Quick Concept Quiz: HashMaps',
            xp: 20,
            completed: false
        });

        // Save to DB
        await saveGeneratedTasks(userId, date, tasks);

        return tasks;

    } catch (error) {
        console.error('Task generation failed:', error);
        // Fallback tasks
        return [
            { type: 'dsa', title: 'Solve 1 LeetCode Easy', xp: 50, completed: false },
            { type: 'quiz', title: 'Read System Design Article', xp: 20, completed: false }
        ];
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
        // Try insert first, ignore conflict (tasks already saved today)
        const { error } = await supabase.from('daily_tasks').insert({
            user_id: userId,
            date,
            tasks,
            total_count: tasks.length,
            completed_count: tasks.filter(t => t.completed).length
        });
        // Ignore duplicate key errors (tasks already exist for today)
        if (error && error.code !== '23505') {
            console.error('Save tasks error:', error);
        }
    } catch (err) {
        console.error('Save tasks failed:', err);
    }
};

export const markTaskComplete = async (userId, taskIndex, tasks) => {
    const newTasks = [...tasks];
    const task = newTasks[taskIndex];

    // Award XP if the task was just completed (not un-completed)
    if (task && task.completed && task.xp) {
        try {
            await awardXP(userId, task.xp, `task_complete:${task.type || 'general'}`);
        } catch (err) {
            console.error('Failed to award XP for task:', err);
        }
    }

    await updateDailyTasks(userId, newTasks);

    return newTasks;
};

// Update entire task list for a day (Add/Edit/Delete)
export const updateDailyTasks = async (userId, newTasks) => {
    try {
        const date = new Date().toISOString().split('T')[0];

        const { data, error } = await supabase
            .from('daily_tasks')
            .update({
                tasks: newTasks,
                total_count: newTasks.length,
                completed_count: newTasks.filter(t => t.completed).length
            })
            .eq('user_id', userId)
            .eq('date', date)
            .select();

        if (error) throw error;

        // If no row existed to update, insert it
        if (!data || data.length === 0) {
            const { error: insertError } = await supabase
                .from('daily_tasks')
                .insert({
                    user_id: userId,
                    date,
                    tasks: newTasks,
                    total_count: newTasks.length,
                    completed_count: newTasks.filter(t => t.completed).length
                });

            if (insertError) throw insertError;
        }

        return { success: true };
    } catch (error) {
        console.error('Error updating tasks:', error);
        return { success: false, error };
    }
};
