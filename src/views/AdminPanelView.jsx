
import { useState, useEffect } from 'react';
import {
    ShieldAlert, CheckCircle, XCircle, Users,
    Banknote, Loader2, Link2
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getPendingWithdrawals, approveWithdrawal, rejectWithdrawal, getAllUsers, getReferralEvents } from '../services/adminService';
import { useNavigate } from 'react-router-dom';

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

    if (loading) return <div className="loading-container"><Loader2 className="animate-spin" size={40} /></div>;

    return (
        <div className="admin-view">
            <header className="page-header">
                <div>
                    <h1 className="page-title">
                        <ShieldAlert size={32} style={{ marginRight: '12px', display: 'inline-block', color: 'var(--color-danger)' }} />
                        Admin Panel
                    </h1>
                    <p className="page-subtitle">Platform Management</p>
                </div>
            </header>

            {/* Tabs */}
            <div className="card" style={{ marginBottom: '20px' }}>
                <div className="card-body" style={{ padding: '12px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    <button
                        className={`btn ${activeTab === 'withdrawals' ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setActiveTab('withdrawals')}
                    >
                        <Banknote size={16} style={{ marginRight: '8px' }} /> Withdrawals
                    </button>
                    <button
                        className={`btn ${activeTab === 'users' ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setActiveTab('users')}
                    >
                        <Users size={16} style={{ marginRight: '8px' }} /> Users
                    </button>
                    <button
                        className={`btn ${activeTab === 'referrals' ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setActiveTab('referrals')}
                    >
                        <Link2 size={16} style={{ marginRight: '8px' }} /> Referral Events
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">
                        {activeTab === 'withdrawals' ? 'Pending Requests' : activeTab === 'users' ? 'User Database' : 'Referral Events'}
                    </h3>
                </div>
                <div className="card-body">
                    {/* Withdrawals Tab */}
                    {activeTab === 'withdrawals' && (
                        withdrawals.length === 0 ? (
                            <div className="empty-state">No pending withdrawals.</div>
                        ) : (
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', minWidth: '600px' }}>
                                    <thead>
                                        <tr style={{ borderBottom: '1px solid var(--border-primary)' }}>
                                            <th style={{ padding: '12px' }}>User</th>
                                            <th style={{ padding: '12px' }}>UPI ID</th>
                                            <th style={{ padding: '12px' }}>Amount</th>
                                            <th style={{ padding: '12px' }}>Date</th>
                                            <th style={{ padding: '12px' }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {withdrawals.map(w => (
                                            <tr key={w.id} style={{ borderBottom: '1px solid var(--border-secondary)' }}>
                                                <td style={{ padding: '12px' }}>
                                                    <div style={{ fontWeight: 500 }}>{w.profiles?.full_name}</div>
                                                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>@{w.profiles?.username}</div>
                                                </td>
                                                <td style={{ padding: '12px', fontFamily: 'monospace' }}>{w.upi_id}</td>
                                                <td style={{ padding: '12px', fontWeight: 'bold' }}>₹{w.amount}</td>
                                                <td style={{ padding: '12px' }}>{new Date(w.created_at).toLocaleDateString()}</td>
                                                <td style={{ padding: '12px', display: 'flex', gap: '8px' }}>
                                                    <button
                                                        className="btn btn-sm"
                                                        style={{ background: '#22c55e', color: 'white', border: 'none' }}
                                                        onClick={() => handleApprove(w.id)}
                                                    >
                                                        <CheckCircle size={14} style={{ marginRight: '4px' }} /> Approve
                                                    </button>
                                                    <button
                                                        className="btn btn-sm"
                                                        style={{ background: '#ef4444', color: 'white', border: 'none' }}
                                                        onClick={() => handleReject(w.id)}
                                                    >
                                                        <XCircle size={14} style={{ marginRight: '4px' }} /> Reject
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
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', minWidth: '500px' }}>
                                <thead>
                                    <tr style={{ borderBottom: '1px solid var(--border-primary)' }}>
                                        <th style={{ padding: '12px' }}>Name</th>
                                        <th style={{ padding: '12px' }}>Goal</th>
                                        <th style={{ padding: '12px' }}>XP</th>
                                        <th style={{ padding: '12px' }}>Streak</th>
                                        <th style={{ padding: '12px' }}>Level</th>
                                        <th style={{ padding: '12px' }}>Role</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map(u => (
                                        <tr key={u.id} style={{ borderBottom: '1px solid var(--border-secondary)' }}>
                                            <td style={{ padding: '12px' }}>
                                                <div style={{ fontWeight: 500 }}>{u.full_name}</div>
                                                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>@{u.username}</div>
                                            </td>
                                            <td style={{ padding: '12px' }}>{u.target_goal}</td>
                                            <td style={{ padding: '12px' }}>{u.xp}</td>
                                            <td style={{ padding: '12px' }}>{u.streak_current}</td>
                                            <td style={{ padding: '12px' }}>{u.level}</td>
                                            <td style={{ padding: '12px' }}>
                                                <span style={{
                                                    fontSize: '11px', padding: '2px 8px', borderRadius: '12px',
                                                    background: u.role === 'admin' ? '#ef444420' : '#6366f120',
                                                    color: u.role === 'admin' ? '#ef4444' : '#6366f1'
                                                }}>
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
                            <div className="empty-state">No referral events yet.</div>
                        ) : (
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', minWidth: '500px' }}>
                                    <thead>
                                        <tr style={{ borderBottom: '1px solid var(--border-primary)' }}>
                                            <th style={{ padding: '12px' }}>Referrer</th>
                                            <th style={{ padding: '12px' }}>Referred User</th>
                                            <th style={{ padding: '12px' }}>Status</th>
                                            <th style={{ padding: '12px' }}>Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {referralEvents.map(evt => (
                                            <tr key={evt.id} style={{ borderBottom: '1px solid var(--border-secondary)' }}>
                                                <td style={{ padding: '12px' }}>{evt.referrer?.full_name || 'Unknown'}</td>
                                                <td style={{ padding: '12px' }}>{evt.referred_user?.full_name || 'Anonymous'}</td>
                                                <td style={{ padding: '12px' }}>
                                                    <span style={{
                                                        fontSize: '11px', padding: '2px 8px', borderRadius: '12px',
                                                        background: evt.status === 'verified' ? '#22c55e20' : '#f59e0b20',
                                                        color: evt.status === 'verified' ? '#22c55e' : '#f59e0b'
                                                    }}>
                                                        {evt.status}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '12px' }}>{new Date(evt.created_at).toLocaleDateString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )
                    )}
                </div>
            </div>
        </div>
    );
}

export default AdminPanelView;
