import { supabase } from './supabaseClient';
import { awardXP, XP_ACTIONS } from './xpService';
import { safeQuery } from '../utils/safeQuery';

// Fetch all user progress (solved questions)
export const fetchUserDsaProgress = async (userId) => {
    try {
        const { data, error } = await supabase
            .from('user_questions')
            .select('question_id, status, completed_at, notes')
            .eq('user_id', userId);

        if (error) throw error;

        // Transform array to map for easy lookup
        const progressMap = {};
        (data || []).forEach(item => {
            progressMap[item.question_id] = item;
        });

        return progressMap;
    } catch (error) {
        console.error('Error fetching DSA progress:', error);
        return {};
    }
};

// Fetch DSA Topics and Questions from DB (questions table only)
export const fetchDSAStructure = async () => {
    try {
        // Fetch all active questions
        const { data: questions, error } = await safeQuery(
            () => supabase.from('questions').select('*').eq('is_active', true).order('topic'),
            { fallback: [], label: 'Fetch questions' }
        );

        if (error) throw error;
        if (!questions || questions.length === 0) return {};

        const structure = {};

        // Group by topic
        questions.forEach(q => {
            // Slugify topic for key
            const topicKey = q.topic.toLowerCase().replace(/\s+/g, '');
            const topicName = q.topic; // Use raw topic as name

            if (!structure[topicKey]) {
                structure[topicKey] = {
                    name: topicName,
                    easy: [],
                    medium: [],
                    hard: [],
                    epic: []
                };
            }

            const diff = q.difficulty?.toLowerCase() || 'medium';
            if (structure[topicKey][diff]) {
                structure[topicKey][diff].push(q);
            }
        });

        return structure;

    } catch (error) {
        console.error("Failed to fetch DSA structure", error);
        return {};
    }
};

// Cache clearing is handled by React Query
export const clearDsaCache = () => { };

// Toggle Question Status
export const toggleDsaQuestionStatus = async (userId, questionId, currentStatus, questionData) => {
    try {
        const qId = String(questionId);
        const newStatus = currentStatus === 'solved' ? null : 'solved';

        if (newStatus === 'solved') {
            const { error } = await supabase
                .from('user_questions')
                .upsert({
                    user_id: userId,
                    question_id: qId,
                    status: 'solved',
                    completed_at: new Date().toISOString()
                }, { onConflict: 'user_id,question_id' });

            if (error) throw error;

            // Award XP
            await awardXP(userId, XP_ACTIONS.DSA_SOLVE, { questionId: qId, difficulty: questionData?.difficulty });

            return { status: 'solved' };
        } else {
            const { error } = await supabase
                .from('user_questions')
                .delete()
                .eq('user_id', userId)
                .eq('question_id', qId);

            if (error) throw error;

            return { status: null };
        }
    } catch (error) {
        console.error('Error toggling question:', error);
        return { error };
    }
};

export const getDsaStats = (progressMap, dsaStructure) => {
    let totalSolved = 0;
    let easy = 0;
    let medium = 0;
    let hard = 0;

    if (!dsaStructure) return { totalSolved: 0, easy: 0, medium: 0, hard: 0 };

    Object.values(dsaStructure).forEach(topic => {
        ['easy', 'medium', 'hard', 'epic'].forEach(difficulty => {
            if (topic[difficulty]) {
                topic[difficulty].forEach(q => {
                    if (progressMap[String(q.id)]?.status === 'solved') {
                        totalSolved++;
                        if (difficulty === 'easy') easy++;
                        if (difficulty === 'medium') medium++;
                        if (difficulty === 'hard') hard++;
                    }
                });
            }
        });
    });

    return { totalSolved, easy, medium, hard };
};

// Save detailed progress
export const saveDsaQuestionProgress = async (userId, questionId, details) => {
    try {
        const payload = {
            user_id: userId,
            question_id: String(questionId),
            status: 'solved',
            notes: details.notes,
            completed_at: details.completedAt || new Date().toISOString(),
            next_revision_date: details.nextRevisionDate
        };

        const { error } = await supabase
            .from('user_questions')
            .upsert(payload, { onConflict: 'user_id,question_id' });

        if (error) throw error;

        return { success: true };
    } catch (error) {
        console.error('Error saving question details:', error);
        return { success: false, error };
    }
};
