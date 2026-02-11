
import { supabase } from './supabaseClient';
import { awardXP, XP_VALUES } from './xpService';
import { DSA_QUESTIONS } from '../data/dsaQuestions';

// Fetch all user progress (solved questions)
// Since DSA questions use integer IDs from static data (not DB UUIDs),
// we store question_id as text and track progress locally + in DB.
// Cache key
const CACHE_KEY = 'dsa_progress_cache';
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export const fetchUserDsaProgress = async (userId) => {
    try {
        // Check Cache
        const cached = localStorage.getItem(CACHE_KEY);
        if (cached) {
            const { data, timestamp, uId } = JSON.parse(cached);
            if (uId === userId && Date.now() - timestamp < CACHE_DURATION) {
                return data;
            }
        }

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

        // Set Cache
        localStorage.setItem(CACHE_KEY, JSON.stringify({
            data: progressMap,
            timestamp: Date.now(),
            uId: userId
        }));

        return progressMap;
    } catch (error) {
        console.error('Error fetching DSA progress:', error);
        return {};
    }
};

// Clear cache (call this on logout or manual refresh)
export const clearDsaCache = () => localStorage.removeItem(CACHE_KEY);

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

export const getDsaStats = (progressMap) => {
    let totalSolved = 0;
    let easy = 0;
    let medium = 0;
    let hard = 0;

    Object.values(DSA_QUESTIONS).forEach(topic => {
        ['easy', 'medium', 'hard'].forEach(difficulty => {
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

        // Invalidate cache so next fetch gets fresh data
        localStorage.removeItem(CACHE_KEY);

        return { success: true };
    } catch (error) {
        console.error('Error saving question details:', error);
        return { success: false, error };
    }
};
