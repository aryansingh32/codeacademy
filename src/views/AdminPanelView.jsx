import { useState, useEffect } from 'react';
import {
    ShieldAlert, CheckCircle, XCircle, Users,
    Banknote, Loader2, Link2, Database, Settings, Trophy, CreditCard,
    Map, ToggleLeft, Wallet
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getPendingWithdrawals, approveWithdrawal, rejectWithdrawal, getAllUsers, getReferralEvents } from '../services/adminService';
import { useNavigate } from 'react-router-dom';
import AdminQuestionsView from './AdminQuestionsView';
import AdminReferralsView from './AdminReferralsView';
import AdminGamificationView from './AdminGamificationView';
import AdminPricingView from './AdminPricingView';
import AdminRoadmapsView from './AdminRoadmapsView';
import AdminFeaturesView from './AdminFeaturesView';
import AdminWalletView from './AdminWalletView';

function AdminPanelView() {
    const { user, profile } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('withdrawals');
    const [withdrawals, setWithdrawals] = useState([]);
    const [users, setUsers] = useState([]);
    const [referralEvents, setReferralEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    // Admin Guard
    useEffect(() => {
        if (profile && profile.role !== 'admin') {
            navigate('/dashboard', { replace: true });
        }
    }, [profile, navigate]);

    useEffect(() => {
        if (profile?.role === 'admin') {
            loadData();
        }
    }, [profile, activeTab]);

    const loadData = async () => {
        // Handled by sub-components
        if (['questions', 'referral_settings', 'gamification', 'pricing', 'roadmaps', 'features', 'wallet'].includes(activeTab)) return;

        setLoading(true);
        if (activeTab === 'withdrawals') {
            const data = await getPendingWithdrawals();
            setWithdrawals(data);
        } else if (activeTab === 'users') {
            const data = await getAllUsers();
            setUsers(data);
        } else if (activeTab === 'referrals') {
            const data = await getReferralEvents();
            setReferralEvents(data);
        }
        setLoading(false);
    };

    const handleApprove = async (id) => {
        if (window.confirm('Approve this withdrawal? Ensure you have sent the UPI payment.')) {
            await approveWithdrawal(id, user.id);
            loadData();
        }
    };

    const handleReject = async (id) => {
        const reason = window.prompt('Rejection reason (optional):');
        if (reason !== null) {
            await rejectWithdrawal(id, user.id, reason);
            loadData();
        }
    };

    if (profile && profile.role !== 'admin') {
        return null;
    }

    return (
        <div className="admin-view p-4">
            <header className="page-header mb-6">
                <div>
                    <h1 className="page-title text-2xl font-bold flex items-center">
                        <ShieldAlert size={32} className="text-red-500 mr-3" />
                        Admin Panel
                    </h1>
                    <p className="page-subtitle text-gray-400">Platform Management</p>
                </div>
            </header>

            {/* Tabs */}
            <div className="card mb-6 overflow-x-auto">
                <div className="card-body p-3 flex gap-3 whitespace-nowrap">
                    <button
                        className={`btn ${activeTab === 'withdrawals' ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setActiveTab('withdrawals')}
                    >
                        <Banknote size={16} className="mr-2" /> Withdrawals
                    </button>
                    <button
                        className={`btn ${activeTab === 'questions' ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setActiveTab('questions')}
                    >
                        <Database size={16} className="mr-2" /> Questions
                    </button>
                    <button
                        className={`btn ${activeTab === 'pricing' ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setActiveTab('pricing')}
                    >
                        <CreditCard size={16} className="mr-2" /> Pricing
                    </button>
                    <button
                        className={`btn ${activeTab === 'gamification' ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setActiveTab('gamification')}
                    >
                        <Trophy size={16} className="mr-2" /> Gamification
                    </button>
                    <button
                        className={`btn ${activeTab === 'roadmaps' ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setActiveTab('roadmaps')}
                    >
                        <Map size={16} className="mr-2" /> Roadmaps
                    </button>
                    <button
                        className={`btn ${activeTab === 'features' ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setActiveTab('features')}
                    >
                        <ToggleLeft size={16} className="mr-2" /> Features
                    </button>
                    <button
                        className={`btn ${activeTab === 'wallet' ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setActiveTab('wallet')}
                    >
                        <Wallet size={16} className="mr-2" /> Wallet Mang.
                    </button>
                    <button
                        className={`btn ${activeTab === 'users' ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setActiveTab('users')}
                    >
                        <Users size={16} className="mr-2" /> Users
                    </button>
                    <button
                        className={`btn ${activeTab === 'referrals' ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setActiveTab('referrals')}
                    >
                        <Link2 size={16} className="mr-2" /> Referrals
                    </button>
                    <button
                        className={`btn ${activeTab === 'referral_settings' ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setActiveTab('referral_settings')}
                    >
                        <Settings size={16} className="mr-2" /> Referral Config
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="card min-h-[400px]">
                {loading && !['questions', 'referral_settings', 'gamification', 'pricing', 'roadmaps', 'features', 'wallet'].includes(activeTab) ? (
                    <div className="flex justify-center items-center h-64">
                        <Loader2 className="animate-spin" size={40} />
                    </div>
                ) : (
                    <div className="card-body p-0">
                        {/* Sub-Views */}
                        {activeTab === 'questions' && <AdminQuestionsView />}
                        {activeTab === 'referral_settings' && <AdminReferralsView />}
                        {activeTab === 'gamification' && <AdminGamificationView />}
                        {activeTab === 'pricing' && <AdminPricingView />}
                        {activeTab === 'roadmaps' && <AdminRoadmapsView />}
                        {activeTab === 'features' && <AdminFeaturesView />}
                        {activeTab === 'wallet' && <AdminWalletView />}

                        {/* Withdrawals Tab */}
                        {activeTab === 'withdrawals' && (
                            withdrawals.length === 0 ? (
                                <div className="p-8 text-center text-gray-500">No pending withdrawals.</div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="border-b border-white/10">
                                                <th className="p-4">User</th>
                                                <th className="p-4">UPI ID</th>
                                                <th className="p-4">Amount</th>
                                                <th className="p-4">Date</th>
                                                <th className="p-4">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {withdrawals.map(w => (
                                                <tr key={w.id} className="border-b border-white/5 hover:bg-white/5">
                                                    <td className="p-4">
                                                        <div className="font-medium">{w.profiles?.full_name}</div>
                                                        <div className="text-xs text-gray-400">@{w.profiles?.username}</div>
                                                    </td>
                                                    <td className="p-4 font-mono">{w.upi_id}</td>
                                                    <td className="p-4 font-bold text-green-400">₹{w.amount}</td>
                                                    <td className="p-4 text-sm text-gray-400">{new Date(w.created_at).toLocaleDateString()}</td>
                                                    <td className="p-4 flex gap-2">
                                                        <button
                                                            className="btn btn-sm bg-green-600 hover:bg-green-700 text-white border-0"
                                                            onClick={() => handleApprove(w.id)}
                                                        >
                                                            <CheckCircle size={14} className="mr-1" /> Approve
                                                        </button>
                                                        <button
                                                            className="btn btn-sm bg-red-600 hover:bg-red-700 text-white border-0"
                                                            onClick={() => handleReject(w.id)}
                                                        >
                                                            <XCircle size={14} className="mr-1" /> Reject
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )
                        )}

                        {/* Users Tab */}
                        {activeTab === 'users' && (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-white/10">
                                            <th className="p-4">Name</th>
                                            <th className="p-4">XP</th>
                                            <th className="p-4">Streak</th>
                                            <th className="p-4">Level</th>
                                            <th className="p-4">Role</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.map(u => (
                                            <tr key={u.id} className="border-b border-white/5 hover:bg-white/5">
                                                <td className="p-4">
                                                    <div className="font-medium">{u.full_name}</div>
                                                    <div className="text-xs text-gray-400">@{u.username}</div>
                                                </td>
                                                <td className="p-4">{u.xp}</td>
                                                <td className="p-4">{u.streak_current}</td>
                                                <td className="p-4">{u.level}</td>
                                                <td className="p-4">
                                                    <span className={`text-xs px-2 py-1 rounded-full ${u.role === 'admin' ? 'bg-red-500/20 text-red-400' : 'bg-indigo-500/20 text-indigo-400'
                                                        }`}>
                                                        {u.role || 'user'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {/* Referral Events Tab */}
                        {activeTab === 'referrals' && (
                            referralEvents.length === 0 ? (
                                <div className="p-8 text-center text-gray-500">No referral events yet.</div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="border-b border-white/10">
                                                <th className="p-4">Referrer</th>
                                                <th className="p-4">Referred User</th>
                                                <th className="p-4">Status</th>
                                                <th className="p-4">Date</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {referralEvents.map(evt => (
                                                <tr key={evt.id} className="border-b border-white/5 hover:bg-white/5">
                                                    <td className="p-4">{evt.referrer?.full_name || 'Unknown'}</td>
                                                    <td className="p-4">{evt.referred_user?.full_name || 'Anonymous'}</td>
                                                    <td className="p-4">
                                                        <span className={`text-xs px-2 py-1 rounded-full ${evt.status === 'verified' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                                                            }`}>
                                                            {evt.status}
                                                        </span>
                                                    </td>
                                                    <td className="p-4 text-sm text-gray-400">{new Date(evt.created_at).toLocaleDateString()}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

export default AdminPanelView;
