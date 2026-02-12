
import { useState, useEffect } from 'react';
import {
    Wallet, Users, Copy, Share2,
    TrendingUp, ArrowRight, AlertCircle, CheckCircle2,
    Loader2
} from 'lucide-react';
import { ShimmerDashboard } from '../components/Shimmer';
import { useAuth } from '../contexts/AuthContext';
import {
    generateReferralCode, getWalletData, requestWithdrawal, getUserReferrals
} from '../services/referralService';

function ReferralsView() {
    const { user, profile } = useAuth();
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(null);
    const [referralCode, setReferralCode] = useState('');
    const [wallet, setWallet] = useState({ balance: 0, total_earned: 0, withdrawn_amount: 0 });
    const [referrals, setReferrals] = useState([]);
    const [withdrawAmount, setWithdrawAmount] = useState('');
    const [upiId, setUpiId] = useState('');
    const [showWithdraw, setShowWithdraw] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [message, setMessage] = useState(null);

    useEffect(() => {
        if (user) {
            loadReferralData();
        } else {
            setLoading(false);
        }
    }, [user]);

    // Safety net: force-exit loading after 10 seconds
    useEffect(() => {
        if (!loading) return;
        const timeout = setTimeout(() => {
            if (loading) {
                console.warn('[ReferralsView] Loading timeout');
                setLoading(false);
                setLoadError('Loading took too long.');
            }
        }, 25000);
        return () => clearTimeout(timeout);
    }, [loading]);

    const loadReferralData = async () => {
        // Check cache
        const cached = sessionStorage.getItem('referrals_cache');
        if (cached) {
            const { code, wData, refData, timestamp } = JSON.parse(cached);
            if (Date.now() - timestamp < 5 * 60 * 1000) { // 5 min cache
                setReferralCode(code);
                setWallet(wData);
                setUpiId(wData.upi_id || '');
                setReferrals(refData);
                setLoading(false);
                return;
            }
        }

        setLoading(true);
        try {
            // 1. Get or create referral code
            const codeResult = await generateReferralCode(user.id, profile?.full_name || 'User');

            // 2. Get wallet data
            const walletData = await getWalletData(user.id);

            // 3. Get referral history
            const referralData = await getUserReferrals(user.id);

            const code = codeResult?.code || `CP-${(user.id || '').slice(0, 6).toUpperCase()}`;

            setReferralCode(code);
            if (walletData) {
                setWallet(walletData);
                setUpiId(walletData.upi_id || '');
            }
            setReferrals(referralData || []);

            // Set Cache
            sessionStorage.setItem('referrals_cache', JSON.stringify({
                code,
                wData: walletData || { balance: 0, total_earned: 0 },
                refData: referralData || [],
                timestamp: Date.now()
            }));

        } catch (error) {
            console.error('Failed to load referral data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCopy = () => {
        const link = `https://codepath.academy/join?ref=${referralCode}`;
        navigator.clipboard.writeText(link);
        setMessage({ type: 'success', text: 'Referral link copied to clipboard!' });
        setTimeout(() => setMessage(null), 3000);
    };

    const handleWithdraw = async (e) => {
        e.preventDefault();
        const amount = parseInt(withdrawAmount);
        if (amount > wallet.balance) {
            setMessage({ type: 'error', text: 'Insufficient balance' });
            return;
        }
        if (amount < 50) {
            setMessage({ type: 'error', text: 'Minimum withdrawal is ₹50' });
            return;
        }
        if (!upiId.includes('@')) {
            setMessage({ type: 'error', text: 'Please enter a valid UPI ID (e.g. name@bank)' });
            return;
        }

        setActionLoading(true);
        try {
            const result = await requestWithdrawal(user.id, amount, upiId);
            if (result?.error) {
                setMessage({ type: 'error', text: result.error.message || 'Withdrawal failed' });
            } else {
                setMessage({ type: 'success', text: `Withdrawal request for ₹${amount} submitted! Admin will approve shortly.` });
                setShowWithdraw(false);
                setWithdrawAmount('');
                await loadReferralData();
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Something went wrong. Try again.' });
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) return <ShimmerDashboard />;

    const referralLink = `https://codepath.academy/join?ref=${referralCode}`;

    return (
        <>
            {loadError && (
                <div style={{ background: '#ef444420', border: '1px solid #ef4444', borderRadius: '8px', padding: '12px 16px', margin: '0 0 16px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#ef4444' }}>
                    <span>{loadError}</span>
                    <button className="btn btn-sm" style={{ color: '#ef4444', border: '1px solid #ef4444', background: 'transparent' }} onClick={loadReferralData}>Retry</button>
                </div>
            )}
            <div className="referrals-view">
                <header className="page-header">
                    <div>
                        <h1 className="page-title"><Wallet size={32} style={{ marginRight: '12px', display: 'inline-block' }} /> Refer & Earn</h1>
                        <p className="page-subtitle">Invite friends, verify their progress, earn ₹50 per friend.</p>
                    </div>
                </header>

                {/* Status Message */}
                {message && (
                    <div className={`toast ${message.type}`} style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px' }}>
                        {message.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                        {message.text}
                    </div>
                )}

                <div className="grid-2">
                    {/* Left Col: Earnings & Action */}
                    <div>
                        {/* Wallet Card */}
                        <div className="card wallet-card" style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)', color: 'white' }}>
                            <div className="card-body">
                                <span style={{ opacity: 0.8, fontSize: '14px' }}>Available Balance</span>
                                <div style={{ fontSize: '48px', fontWeight: 'bold', margin: '8px 0' }}>₹{wallet.balance || 0}</div>

                                <div style={{ marginTop: '24px', display: 'flex', gap: '24px' }}>
                                    <div>
                                        <span style={{ opacity: 0.8, fontSize: '12px' }}>Total Earned</span>
                                        <div style={{ fontSize: '20px', fontWeight: '600' }}>₹{wallet.total_earned || 0}</div>
                                    </div>
                                    <div>
                                        <span style={{ opacity: 0.8, fontSize: '12px' }}>Withdrawn</span>
                                        <div style={{ fontSize: '20px', fontWeight: '600' }}>₹{wallet.withdrawn_amount || 0}</div>
                                    </div>
                                </div>

                                <button
                                    className="btn"
                                    style={{ marginTop: '24px', width: '100%', background: 'white', color: '#4f46e5', border: 'none' }}
                                    onClick={() => setShowWithdraw(!showWithdraw)}
                                >
                                    Withdraw to UPI
                                </button>
                            </div>
                        </div>

                        {/* Withdrawal Form */}
                        {showWithdraw && (
                            <div className="card" style={{ marginTop: '24px', animation: 'fadeIn 0.3s ease' }}>
                                <div className="card-header">
                                    <h3 className="card-title">Request Withdrawal</h3>
                                </div>
                                <div className="card-body">
                                    <form onSubmit={handleWithdraw}>
                                        <div className="form-group">
                                            <label className="form-label">UPI ID (e.g. 9876543210@upi)</label>
                                            <input
                                                type="text"
                                                className="form-input"
                                                value={upiId}
                                                onChange={e => setUpiId(e.target.value)}
                                                required
                                                placeholder="user@bank"
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Amount (Min ₹50)</label>
                                            <input
                                                type="number"
                                                className="form-input"
                                                value={withdrawAmount}
                                                onChange={e => setWithdrawAmount(e.target.value)}
                                                required
                                                min="50"
                                                max={wallet.balance}
                                            />
                                        </div>
                                        <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={actionLoading}>
                                            {actionLoading ? <Loader2 className="animate-spin" size={16} /> : 'Confirm Request'}
                                        </button>
                                    </form>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right Col: Link & History */}
                    <div>
                        {/* Share Link */}
                        <div className="card">
                            <div className="card-header">
                                <h3 className="card-title">Your Referral Link</h3>
                            </div>
                            <div className="card-body">
                                <div style={{
                                    background: 'var(--bg-secondary)', padding: '12px', borderRadius: '8px',
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                    border: '1px solid var(--border-primary)'
                                }}>
                                    <code style={{ color: 'var(--accent-primary)', fontWeight: '600' }}>{referralCode}</code>
                                    <button className="btn-icon" onClick={handleCopy}><Copy size={16} /></button>
                                </div>
                                <p style={{ marginTop: '12px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                                    Share this link with your college friends. You get ₹50 when they complete 3 days of tasks!
                                </p>
                                <div style={{ marginTop: '16px', display: 'flex', gap: '12px' }}>
                                    <button className="btn btn-secondary" style={{ flex: 1 }} onClick={handleCopy}>
                                        <Share2 size={16} style={{ marginRight: '8px' }} /> Copy Link
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* History */}
                        <div className="card" style={{ marginTop: '24px' }}>
                            <div className="card-header">
                                <h3 className="card-title">Referral History</h3>
                            </div>
                            <div className="card-body">
                                {referrals.length === 0 ? (
                                    <div className="empty-state" style={{ padding: '24px' }}>
                                        <Users size={40} style={{ opacity: 0.3, marginBottom: '12px' }} />
                                        <p style={{ color: 'var(--text-tertiary)' }}>No referrals yet. Share your link to get started!</p>
                                    </div>
                                ) : (
                                    <div className="referral-list">
                                        {referrals.map(ref => (
                                            <div key={ref.id} className="referral-item" style={{
                                                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                                padding: '12px 0', borderBottom: '1px solid var(--border-secondary)'
                                            }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                    <div style={{
                                                        width: '32px', height: '32px', borderRadius: '50%',
                                                        background: 'var(--bg-secondary)', display: 'flex',
                                                        alignItems: 'center', justifyContent: 'center', fontWeight: '600'
                                                    }}>
                                                        {(ref.referred_user?.full_name || ref.status)?.[0]?.toUpperCase() || '?'}
                                                    </div>
                                                    <div>
                                                        <div style={{ fontWeight: '500' }}>{ref.referred_user?.full_name || 'Anonymous'}</div>
                                                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                                                            {new Date(ref.timestamp).toLocaleDateString()}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div style={{ textAlign: 'right' }}>
                                                    <div style={{
                                                        fontSize: '11px', padding: '2px 8px', borderRadius: '12px',
                                                        background: ref.status === 'verified' ? '#22c55e20' : ref.status === 'paid' ? '#22c55e20' : '#f59e0b20',
                                                        color: ref.status === 'verified' || ref.status === 'paid' ? '#22c55e' : '#f59e0b'
                                                    }}>
                                                        {ref.status.replace('_', ' ').toUpperCase()}
                                                    </div>
                                                    {ref.earned_amount > 0 && <div style={{ fontSize: '12px', marginTop: '2px', color: '#22c55e' }}>+ ₹{ref.earned_amount}</div>}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default ReferralsView;
