import { supabase } from './supabaseClient';
import { safeQuery } from '../utils/safeQuery';

// Generate a unique referral code for a new user
export const generateReferralCode = async (userId, name) => {
    try {
        // Check if user already has a code
        const { data: existing } = await supabase
            .from('referral_codes')
            .select('*')
            .eq('user_id', userId)
            .maybeSingle();

        if (existing) return existing;

        const base = name.replace(/[^a-zA-Z0-9]/g, '').slice(0, 4).toUpperCase();
        const random = Math.floor(1000 + Math.random() * 9000);
        const code = `CP-${base}${random}`;

        const { data, error } = await supabase
            .from('referral_codes')
            .insert({ user_id: userId, code })
            .select()
            .single();

        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Error creating referral code:', error);
        return { code: `CP-${userId.slice(0, 6).toUpperCase()}` };
    }
};

// Track a referral link click (Local attribution only, no DB spam)
export const trackReferralClick = (code) => {
    if (code) {
        localStorage.setItem('referral_code', code);
    }
};

// Process usage of a referral code during signup
export const processReferralSignup = async (newUserId, referralCode) => {
    if (!referralCode) return;

    try {
        // Secure RPC handling attribution (Status: signed_up)
        // No reward is given yet. Reward is given on payment.
        const { error } = await supabase.rpc('process_referral_signup', {
            ref_code: referralCode
        });

        if (error) {
            console.error('Referral processing failed:', error);
        }
    } catch (error) {
        console.error('Error processing referral signup:', error);
    }
};

// Process Payment & Reward Referrer (Server-side Trigger)
// This is typically called by a webhook, but if we have a client-side payment success callback,
// we can trigger this to "claim" the reward. Server RPC verifies the purchase.
export const processPaymentReferral = async (userId, razorpayPaymentId) => {
    try {
        const { error } = await supabase.rpc('process_payment_referral', {
            purchaser_uuid: userId,
            razorpay_payment_id: razorpayPaymentId
        });

        if (error) throw error;
        return { success: true };
    } catch (error) {
        console.error('Payment referral processing failed:', error);
        return { success: false, error };
    }
};

// Verifies a referral action (Secure Admin RPC - Manual)
export const verifyReferralAction = async (referralEventId) => {
    try {
        const { error } = await supabase.rpc('verify_referral_reward', {
            event_id: referralEventId
        });

        if (error) throw error;
        return { success: true };
    } catch (error) {
        console.error('Verify referral failed:', error);
        return { success: false, error };
    }
};

// Get Wallet Data
export const getWalletData = async (userId) => {
    const { data } = await safeQuery(
        () => supabase.from('wallet').select('*').eq('user_id', userId).single(),
        { fallback: { balance: 0, total_earned: 0, withdrawn_amount: 0 }, label: 'Get wallet' }
    );
    return data;
};

// Get user's referral events
export const getUserReferrals = async (userId) => {
    const { data } = await safeQuery(
        () => supabase
            .from('referral_events')
            .select('*, referred_user:referred_user_id(full_name, username)')
            .eq('referrer_id', userId)
            .order('timestamp', { ascending: false }),
        { fallback: [], label: 'Get referrals' }
    );
    return data;
};

// Request Withdrawal (SECURE RPC)
export const requestWithdrawal = async (userId, amount, upiId) => {
    try {
        const { data, error } = await supabase.rpc('request_withdrawal', {
            user_uuid: userId,
            withdraw_amount: amount,
            upi_addr: upiId
        });

        if (error) throw error;
        if (data === false) return { error: { message: 'Insufficient balance' } };

        return { success: true };
    } catch (error) {
        console.error('Withdrawal request failed:', error);
        return { success: false, error };
    }
};
