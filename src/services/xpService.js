
import { supabase } from './supabaseClient';
import { safeQuery } from '../utils/safeQuery';

export const XP_VALUES = {
    DSA_SOLVE: 50,
    DAILY_TASKS_COMPLETE: 200,
    STREAK_KEEP: 25,
    PROJECT_STEP: 150,
    PROJECT_COMPLETE: 1000,
    REFERRAL_VERIFIED: 500,
    INSURANCE_COST: 10
};

export const calculateLevel = (xp) => {
    // Simple formula: Level = floor(sqrt(XP / 100)) + 1
    return Math.floor(Math.sqrt(Math.max(0, xp) / 100)) + 1;
};

// Award XP to a user and log the event (SECURE RPC)
export const awardXP = async (userId, amount, source, metadata = {}) => {
    try {
        const { error } = await supabase.rpc('increment_xp', {
            user_uuid: userId,
            xp_amount: amount,
            source_type: source,
            metadata: metadata
        });

        if (error) throw error;
        return { success: true };
    } catch (error) {
        console.error('Error awarding XP:', error);
        return { success: false, error };
    }
};

// Check and Update Streak
export const updateStreak = async (userId) => {
    const { data } = await safeQuery(
        () => supabase.from('profiles').select('streak_current, streak_best').eq('id', userId).maybeSingle(),
        { fallback: { streak_current: 0 }, label: 'Fetch streak' }
    );
    return data?.streak_current || 0;
};

// Purchase Streak Insurance (SECURE RPC)
export const buyStreakInsurance = async (userId) => {
    try {
        const { data, error } = await supabase.rpc('buy_streak_insurance', {
            user_uuid: userId,
            cost: XP_VALUES.INSURANCE_COST
        });

        if (error) throw error;
        if (data === false) return { success: false, message: 'Insufficient coins' };

        return { success: true };
    } catch (error) {
        console.error('Error buying insurance:', error);
        return { success: false, error };
    }
};
