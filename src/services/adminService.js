
import { supabase } from './supabaseClient';

// Get pending withdrawals
export const getPendingWithdrawals = async () => {
    try {
        const { data, error } = await supabase
            .from('withdrawals')
            .select('*, profiles(full_name, username)')
            .eq('status', 'pending')
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Error fetching withdrawals:', error);
        return [];
    }
};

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
        const { data: withdrawal } = await supabase
            .from('withdrawals')
            .select('user_id, amount')
            .eq('id', id)
            .single();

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
        const { data: wallet } = await supabase
            .from('wallet')
            .select('balance')
            .eq('user_id', withdrawal.user_id)
            .single();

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
    try {
        const from = page * limit;
        const to = from + limit - 1;

        const { data, error } = await supabase
            .from('profiles')
            .select('id, full_name, username, target_goal, xp, level, streak_current, role')
            .order('xp', { ascending: false })
            .range(from, to);

        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Error fetching users:', error);
        return [];
    }
};

// Get Referral Events for admin
export const getReferralEvents = async () => {
    try {
        const { data, error } = await supabase
            .from('referral_events')
            .select('*, referrer:referrer_id(full_name, username), referred_user:referred_user_id(full_name, username)')
            .order('created_at', { ascending: false })
            .limit(100);

        if (error) throw error;
        return data || [];
    } catch (error) {
        console.error('Error fetching referral events:', error);
        return [];
    }
};
