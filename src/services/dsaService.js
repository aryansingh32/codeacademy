
import { supabase } from './supabaseClient';
import { awardXP, XP_VALUES } from './xpService';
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

// Fetch DSA Topics and Questions from DB and structure them like the legacy JSON
export const fetchDSAStructure = async () => {
    // Attempt to fetch from DB
    try {
        const [topicsRes, questionsRes] = await Promise.all([
            safeQuery(() => supabase.from('dsa_topics').select('*')),
            safeQuery(() => supabase.from('dsa_questions').select('*'))
        ]);

        const topics = topicsRes.data || [];
        const questions = questionsRes.data || [];

        if (topics.length === 0) return {}; // Return empty if no data

        const structure = {};

        // Initialize topics
        topics.forEach(t => {
            structure[t.slug] = {
                name: t.name,
                easy: [],
                medium: [],
                hard: []
            };
        });

        // Populate questions
        questions.forEach(q => {
            // Find topic slug
            const topic = topics.find(t => t.id === q.topic_id);
            if (topic && structure[topic.slug]) {
                const diff = q.difficulty?.toLowerCase();
                if (structure[topic.slug][diff]) {
                    structure[topic.slug][diff].push({
                        ...q,
                        // Ensure compatibility with view
                        topic: topic.slug
                    });
                }
            }
        });

        return structure;

    } catch (error) {
        console.error("Failed to fetch DSA structure", error);
        return {};
    }
};

// Cache clearing is now handled by React Query invalidation
export const clearDsaCache = () => { /* no-op: React Query manages cache */ };

// Toggle Question Status
export const toggleDsaQuestionStatus = async (userId, questionId, currentStatus, questionData) => {
    try {
        const qId = String(questionId); // Ensure string for text column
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
            await awardXP(userId, XP_VALUES.DSA_SOLVE, 'dsa_solve', { questionId: qId });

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

    // Use dsaStructure if provided, otherwise can't calc stats properly without knowing all questions
    if (!dsaStructure) return { totalSolved: 0, easy: 0, medium: 0, hard: 0 };

    Object.values(dsaStructure).forEach(topic => {
        ['easy', 'medium', 'hard'].forEach(difficulty => {
            if (topic[difficulty]) {
                topic[difficulty].forEach(q => {
                    // Check if solved
                    // q.id is UUID now. progressMap keys should be UUIDs.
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

// Save detailed progress (notes, time, attempts) from Modal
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

        // Cache invalidation is now handled by React Query in useDSA hook

        return { success: true };
    } catch (error) {
        console.error('Error saving question details:', error);
        return { success: false, error };
    }
};
