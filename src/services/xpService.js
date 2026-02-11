
import { supabase } from './supabaseClient';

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

// Award XP to a user and log the event
export const awardXP = async (userId, amount, source, metadata = {}) => {
    try {
        // 1. Log the XP event
        const { error: logError } = await supabase
            .from('xp_logs')
            .insert({
                user_id: userId,
                amount,
                source,
                metadata
            });

        if (logError) throw logError;

        // 2. Get current profile to update totals
        const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('xp, level')
            .eq('id', userId)
            .single();

        if (profileError) throw profileError;

        const newXp = (profile.xp || 0) + amount;
        const newLevel = calculateLevel(newXp);

        // 3. Update profile
        const { error: updateError } = await supabase
            .from('profiles')
            .update({
                xp: newXp,
                level: newLevel
            })
            .eq('id', userId);

        if (updateError) throw updateError;

        return { success: true, newXp, newLevel, levelUp: newLevel > profile.level };
    } catch (error) {
        console.error('Error awarding XP:', error);
        return { success: false, error };
    }
};

// Check and Update Streak
export const updateStreak = async (userId) => {
    // This logic is usually better server-side (Cron), 
    // but client-side check on login is a good fallback.
    try {
        const today = new Date().toISOString().split('T')[0];

        const { data: profile } = await supabase
            .from('profiles')
            .select('streak_current, streak_best')
            .eq('id', userId)
            .single();

        // Logic to increment or reset based on dates...
        // For now, we'll let the Cron job handle the authoritative update
        // and just return the current status.
        return profile?.streak_current || 0;
    } catch (error) {
        console.error('Error checking streak:', error);
        return 0;
    }
};

// Purchase Streak Insurance
export const buyStreakInsurance = async (userId) => {
    try {
        const { data: profile } = await supabase
            .from('profiles')
            .select('coins')
            .eq('id', userId)
            .single();

        if ((profile?.coins || 0) < XP_VALUES.INSURANCE_COST) {
            return { success: false, message: 'Insufficient coins' };
        }

        // Deduct coins and add insurance flag (logic simplified)
        const { error } = await supabase
            .from('profiles')
            .update({ coins: profile.coins - XP_VALUES.INSURANCE_COST })
            .eq('id', userId);

        if (error) throw error;

        // Log the event
        await supabase.from('events').insert({
            user_id: userId,
            event_type: 'streak_insurance_purchased',
            metadata: { cost: XP_VALUES.INSURANCE_COST }
        });

        return { success: true };
    } catch (error) {
        console.error('Error buying insurance:', error);
        return { success: false, error };
    }
};
