
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Navigate } from 'react-router-dom';

const AuthView = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { signIn, signUp, user } = useAuth();

    // Capture referral code from URL
    React.useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const refCode = params.get('ref');
        if (refCode) {
            import('../services/referralService').then(({ trackReferralClick }) => {
                trackReferralClick(refCode);
            });
        }
    }, []);

    if (user) {
        return <Navigate to="/dashboard" replace />;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (password.length < 6) {
            setError('Password must be at least 6 characters');
            setLoading(false);
            return;
        }

        try {
            if (isLogin) {
                const { error } = await signIn(email, password);
                if (error) throw error;
            } else {
                // Generate a unique username to prevent collision errors
                const baseName = email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '');
                const uniqueSuffix = Math.floor(Math.random() * 10000);
                const generatedUsername = `${baseName}_${uniqueSuffix}`;

                const { data: { user: newUser }, error } = await signUp(email, password, {
                    full_name: fullName,
                    username: generatedUsername
                });
                if (error) throw error;

                // Process Referral if exists
                const storedRefCode = localStorage.getItem('referral_code');
                if (newUser && storedRefCode) {
                    import('../services/referralService').then(({ processReferralSignup }) => {
                        processReferralSignup(newUser.id, storedRefCode);
                    });
                }

                // Show success message or auto-login logic
                setIsLogin(true);
                setError('Account created! Please check your email to confirm, then sign in.');
                return; // Don't turn off loading instantly so they see the msg
            }
        } catch (err) {
            console.error('Auth Error:', err);
            setError(err.message || 'Authentication failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container" style={{
            display: 'flex', justifyContent: 'center', alignItems: 'center',
            minHeight: '100vh', background: 'var(--bg-primary)'
        }}>
            <div className="auth-card" style={{
                width: '100%', maxWidth: '400px', padding: '2rem',
                background: 'var(--bg-card)', borderRadius: '1rem',
                boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🚀</h1>
                    <h2>CodePath Academy</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        {isLogin ? 'Welcome back, future dev!' : 'Start your journey today'}
                    </p>
                </div>

                {error && (
                    <div style={{
                        padding: '0.75rem', marginBottom: '1rem',
                        background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444',
                        borderRadius: '0.5rem', fontSize: '0.875rem'
                    }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {!isLogin && (
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Full Name</label>
                            <input
                                type="text"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                required
                                style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid var(--border-primary)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                            />
                        </div>
                    )}

                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid var(--border-primary)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid var(--border-primary)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            padding: '0.75rem', borderRadius: '0.5rem', border: 'none',
                            background: 'var(--accent-primary)', color: 'white',
                            fontWeight: '600', cursor: 'pointer', marginTop: '1rem'
                        }}
                    >
                        {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
                    </button>
                </form>

                <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>
                        {isLogin ? "Don't have an account? " : "Already have an account? "}
                    </span>
                    <button
                        onClick={() => setIsLogin(!isLogin)}
                        style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', cursor: 'pointer', fontWeight: '500' }}
                    >
                        {isLogin ? 'Sign Up' : 'Sign In'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AuthView;
