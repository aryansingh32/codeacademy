import { useState } from 'react';
import { supabase } from '../services/supabaseClient';
import { safeQuery } from '../utils/safeQuery';
import { Loader2, Search, Lock, Unlock, DollarSign } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function AdminWalletView() {
    const { user: currentUser } = useAuth();
    const [searchQuery, setSearchQuery] = useState('');
    const [foundUser, setFoundUser] = useState(null);
    const [wallet, setWallet] = useState(null);
    const [loading, setLoading] = useState(false);
    const [processing, setProcessing] = useState(false);

    const handleSearch = async (e) => {
        e.preventDefault();
        setLoading(true);
        setFoundUser(null);
        setWallet(null);

        // Search profile by username or email
        // Note: profiles table might not have email directly readable if not in schema, 
        // but let's assume username is the main public identifier.
        // Actually, let's search by username.
        const { data: profiles } = await safeQuery(
            () => supabase.from('profiles').select('*').ilike('username', `%${searchQuery}%`).limit(1),
            { fallback: [], label: 'Search User' }
        );

        if (profiles.length > 0) {
            setFoundUser(profiles[0]);
            fetchWallet(profiles[0].id);
        } else {
            alert('User not found');
        }
        setLoading(false);
    };

    const fetchWallet = async (userId) => {
        const { data } = await safeQuery(
            () => supabase.from('wallet').select('*').eq('user_id', userId).single(),
            { fallback: null, label: 'Fetch Wallet' }
        );
        setWallet(data);
    };

    const handleFreeze = async (freeze) => {
        if (!foundUser) return;
        if (!confirm(`${freeze ? 'Freeze' : 'Unfreeze'} wallet for ${foundUser.username}?`)) return;

        setProcessing(true);
        try {
            const { error } = await supabase.rpc('admin_freeze_wallet', {
                target_user_uuid: foundUser.id,
                freeze: freeze
            });
            if (error) throw error;
            alert(`Wallet ${freeze ? 'frozen' : 'unfrozen'}`);
            fetchWallet(foundUser.id);
        } catch (err) {
            alert('Error: ' + err.message);
        } finally {
            setProcessing(false);
        }
    };

    const handleAdjust = async () => {
        if (!foundUser) return;
        const amountStr = prompt("Enter amount to ADD (use negative for deduction):");
        if (!amountStr) return;
        const amount = Number(amountStr);
        if (isNaN(amount)) return alert("Invalid amount");

        const reason = prompt("Enter reason for adjustment:");
        if (!reason) return alert("Reason is required");

        setProcessing(true);
        try {
            const { error } = await supabase.rpc('admin_adjust_wallet', {
                target_user_uuid: foundUser.id,
                amount: amount,
                reason: reason
            });
            if (error) throw error;
            alert('Balance adjusted');
            fetchWallet(foundUser.id);
        } catch (err) {
            alert('Error: ' + err.message);
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="p-4 max-w-2xl mx-auto">
            <h2 className="text-xl font-bold mb-6">User Wallet Management</h2>

            <form onSubmit={handleSearch} className="flex gap-2 mb-8">
                <input
                    className="input flex-1"
                    placeholder="Search by username..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                />
                <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? <Loader2 className="animate-spin" /> : <Search size={20} />}
                </button>
            </form>

            {foundUser && (
                <div className="card p-6 border border-border/50">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h3 className="text-2xl font-bold">{foundUser.full_name}</h3>
                            <p className="text-gray-400">@{foundUser.username}</p>
                            <p className="text-xs text-gray-500 mt-1">ID: {foundUser.id}</p>
                        </div>
                        <div className="text-right">
                            {wallet ? (
                                <>
                                    <h4 className="text-3xl font-mono text-green-400">₹{wallet.balance}</h4>
                                    <p className="text-xs text-gray-400">Last Updated: {new Date(wallet.updated_at).toLocaleDateString()}</p>
                                    {wallet.is_frozen && <span className="inline-block px-2 py-1 bg-red-500/20 text-red-400 text-xs rounded mt-2">FROZEN</span>}
                                </>
                            ) : (
                                <p className="text-yellow-500">No Wallet Found</p>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <button
                            onClick={handleAdjust}
                            disabled={processing}
                            className="btn btn-secondary flex items-center justify-center gap-2"
                        >
                            <DollarSign size={18} /> Adjust Balance
                        </button>

                        {wallet?.is_frozen ? (
                            <button
                                onClick={() => handleFreeze(false)}
                                disabled={processing}
                                className="btn border border-green-500 text-green-500 hover:bg-green-500/10 flex items-center justify-center gap-2"
                            >
                                <Unlock size={18} /> Unfreeze Wallet
                            </button>
                        ) : (
                            <button
                                onClick={() => handleFreeze(true)}
                                disabled={processing}
                                className="btn border border-red-500 text-red-500 hover:bg-red-500/10 flex items-center justify-center gap-2"
                            >
                                <Lock size={18} /> Freeze Wallet
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
