
import { supabase } from './supabaseClient';
import { awardXP, XP_VALUES } from './xpService';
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

// Track a referral link click
export const trackReferralClick = async (code) => {
    localStorage.setItem('referral_code', code);

    try {
        const { data: refCode } = await supabase
            .from('referral_codes')
            .select('user_id')
            .eq('code', code)
            .single();

        if (refCode) {
            await supabase.from('referral_events').insert({
                referrer_id: refCode.user_id,
                status: 'clicked',
                ip_address: 'log_on_server',
                device_fp: 'anonymous' // Privacy: Don't store user agent
            });
        }
    } catch (err) {
        console.warn('Failed to track referral click', err);
    }
};

// Process usage of a referral code during signup
export const processReferralSignup = async (newUserId, referralCode) => {
    if (!referralCode) return;

    try {
        const { data: refData } = await supabase
            .from('referral_codes')
            .select('user_id')
            .eq('code', referralCode)
            .single();

        if (!refData) return;

        // Self-referral prevention
        if (refData.user_id === newUserId) {
            console.warn('Self-referral blocked');
            return;
        }

        await supabase.from('referral_events').insert({
            referrer_id: refData.user_id,
            referred_user_id: newUserId,
            status: 'signed_up',
            device_fp: 'anonymous'
        });

    } catch (error) {
        console.error('Error processing referral signup:', error);
    }
};

// Verifies a referral action (basic client-side implementation)
export const verifyReferralAction = async (referralEventId) => {
    try {
        // Update event status to verified
        const { data: event, error: fetchError } = await supabase
            .from('referral_events')
            .select('*, referral_codes(user_id)')
            .eq('id', referralEventId)
            .single();

        if (fetchError || !event) return { success: false };

        // Update status
        await supabase
            .from('referral_events')
            .update({ status: 'verified' })
            .eq('id', referralEventId);

        // Credit wallet
        const { data: wallet } = await supabase
            .from('wallet')
            .select('*')
            .eq('user_id', event.referrer_id)
            .single();

        if (wallet) {
            await supabase
                .from('wallet')
                .update({
                    balance: (wallet.balance || 0) + 50,
                    total_earned: (wallet.total_earned || 0) + 50
                })
                .eq('user_id', event.referrer_id);
        }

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
