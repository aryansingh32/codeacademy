
import { supabase } from './supabaseClient';
import { safeQuery } from '../utils/safeQuery';

// Get pending withdrawals
export const getPendingWithdrawals = async () => {
    const { data } = await safeQuery(
        () => supabase
            .from('withdrawals')
            .select('*, profiles(full_name, username)')
            .eq('status', 'pending')
            .order('created_at', { ascending: false }),
        { fallback: [], label: 'Get pending withdrawals' }
    );
    return data;
};

// Approve/Reject remain as direct writes (or can be wrapped, but writes usually need specific error handling)
// ... keeping them as is for now as they are mutations, but audits suggested standardizing *all* calls.
// Let's stick to reads for safeQuery as it's designed for data checks, but safeQuery can wrap signatures too.
// Actually, safeQuery is generic. Let's leave mutations as is for now to avoid over-engineering, focus on reads.

// Approve Withdrawal
export const approveWithdrawal = async (id, adminId) => {
    try {
        const { error } = await supabase
            .from('withdrawals')
            .update({
                status: 'approved',
                processed_at: new Date().toISOString(),
                admin_note: `Approved by ${adminId}`
            })
            .eq('id', id);

        if (error) throw error;
        return { success: true };
    } catch (error) {
        console.error('Error approving withdrawal:', error);
        return { success: false, error };
    }
};

// Reject Withdrawal (refund balance)
export const rejectWithdrawal = async (id, adminId, reason = '') => {
    try {
        // Get the withdrawal to refund
        const { data: withdrawal } = await safeQuery(
            () => supabase.from('withdrawals').select('user_id, amount').eq('id', id).single(),
            { fallback: null, label: 'Get withdrawal for reject' }
        );

        if (!withdrawal) return { success: false, error: 'Withdrawal not found' };

        // Update status to rejected
        const { error } = await supabase
            .from('withdrawals')
            .update({
                status: 'rejected',
                processed_at: new Date().toISOString(),
                admin_note: `Rejected by ${adminId}${reason ? ': ' + reason : ''}`
            })
            .eq('id', id);

        if (error) throw error;

        // Refund the balance
        const { data: wallet } = await safeQuery(
            () => supabase.from('wallet').select('balance').eq('user_id', withdrawal.user_id).single(),
            { fallback: null, label: 'Get wallet for refund' }
        );

        if (wallet) {
            await supabase
                .from('wallet')
                .update({ balance: (wallet.balance || 0) + withdrawal.amount })
                .eq('user_id', withdrawal.user_id);
        }

        return { success: true };
    } catch (error) {
        console.error('Error rejecting withdrawal:', error);
        return { success: false, error };
    }
};

// Get All Users with pagination
export const getAllUsers = async (page = 0, limit = 50) => {
    const from = page * limit;
    const to = from + limit - 1;

    const { data } = await safeQuery(
        () => supabase
            .from('profiles')
            .select('id, full_name, username, target_goal, xp, level, streak_current, role')
            .order('xp', { ascending: false })
            .range(from, to),
        { fallback: [], label: 'Get all users' }
    );
    return data;
};

// Get Referral Events for admin
export const getReferralEvents = async () => {
    const { data } = await safeQuery(
        () => supabase
            .from('referral_events')
            .select('*, referrer:referrer_id(full_name, username), referred_user:referred_user_id(full_name, username)')
            .order('created_at', { ascending: false })
            .limit(100),
        { fallback: [], label: 'Get referral events' }
    );
    return data;
};
