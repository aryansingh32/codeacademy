import { supabase } from './supabaseClient';
import { fetchGamificationSettings } from './configService';

// XP Action Types (mapped to config keys)
export const XP_ACTIONS = {
    DSA_SOLVE: 'dsa_solve', // difficulty appended dynamically usually
    DAILY_TASKS_COMPLETE: 'daily_tasks_complete',
    STREAK_KEEP: 'streak_keep',
    PROJECT_STEP: 'project_step',
    PROJECT_COMPLETE: 'project_complete',
    REFERRAL_VERIFIED: 'referral_verified'
};

// Fallback XP values for client-side task display (server is source of truth)
export const XP_VALUES = {
    DSA_SOLVE: 50,
    PROJECT_STEP: 30,
    PROJECT_COMPLETE: 200,
    DAILY_TASKS_COMPLETE: 100,
    STREAK_KEEP: 10,
    QUIZ: 20
};


// Calculate level (Client-side display only, server is source of truth)
export const calculateLevel = (xp) => {
    // Formula matching server: Level = floor(sqrt(XP / 100)) + 1
    return Math.floor(Math.sqrt(Math.max(0, xp) / 100)) + 1;
};

// Award XP via Server RPC
export const awardXP = async (userId, actionType, metadata = {}) => {
    try {
        const { error } = await supabase.rpc('increment_xp_v2', {
            user_uuid: userId,
            action_type: actionType,
            metadata: metadata
        });

        if (error) throw error;
        return { success: true };
    } catch (error) {
        console.error('Error awarding XP:', error);
        return { success: false, error };
    }
};

// Update Streak via Server RPC
export const updateStreak = async (userId) => {
    try {
        const { data, error } = await supabase.rpc('update_streak_v2', {
            user_uuid: userId
        });

        if (error) throw error;
        return data; // Returns current streak
    } catch (error) {
        console.error('Error updating streak:', error);
        return 0;
    }
};

// Purchase Streak Insurance
export const buyStreakInsurance = async (userId) => {
    try {
        // Fetch cost from config
        const settings = await fetchGamificationSettings();
        const cost = settings.streakRules?.freeze_cost || 500;

        const { data, error } = await supabase.rpc('buy_streak_insurance', {
            user_uuid: userId,
            cost: cost
        });

        if (error) throw error;
        if (data === false) return { success: false, message: 'Insufficient coins' };

        return { success: true };
    } catch (error) {
        console.error('Error buying insurance:', error);
        return { success: false, error };
    }
};
