import { useState, useEffect } from 'react';
import { Trophy, Star, Award, Flame, Zap, Target, TrendingUp } from 'lucide-react';
import { supabase } from '../services/supabaseClient';
import { useAuth } from '../contexts/AuthContext';
import { useConfig } from '../contexts/ConfigContext';

function GamificationView() {
    const { user, profile } = useAuth();
    const { xpConfig: XP_CONFIG, badges: BADGES, challenges: DISCOMFORT_CHALLENGES } = useConfig();

    const [unlockedBadges, setUnlockedBadges] = useState([]);
    const [dailyChallenge, setDailyChallenge] = useState(null);
    const [loadingBadges, setLoadingBadges] = useState(true);

    useEffect(() => {
        if (user) {
            fetchUserBadges();
        }
    }, [user]);

    useEffect(() => {
        // Set daily challenge (random based on day)
        if (DISCOMFORT_CHALLENGES && DISCOMFORT_CHALLENGES.length > 0) {
            const dayOfYear = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
            const challengeIndex = dayOfYear % DISCOMFORT_CHALLENGES.length;
            setDailyChallenge(DISCOMFORT_CHALLENGES[challengeIndex]);
        }
    }, [DISCOMFORT_CHALLENGES]);

    const fetchUserBadges = async () => {
        setLoadingBadges(true);
        try {
            const { data, error } = await supabase
                .from('user_badges')
                .select('badge_id')
                .eq('user_id', user.id);

            if (error) throw error;
            setUnlockedBadges(data.map(b => b.badge_id));
        } catch (error) {
            console.error('Error fetching badges:', error);
        } finally {
            setLoadingBadges(false);
        }
    };

    const getXpProgress = () => {
        if (!profile || !XP_CONFIG?.levels) return { current: 0, required: 100, percentage: 0 };

        const currentLvl = profile.level || 1;
        // Find config for current level and next level
        // Assuming levels are sorted or we find by level number
        // Fallback to formula matches: Level = floor(sqrt(XP/100)) + 1 -> XP = (Level-1)^2 * 100

        let currentLevelXp = 0;
        let nextLevelXp = 100;

        const levelConfig = XP_CONFIG.levels.find(l => l.level === currentLvl);
        const nextLevelConfig = XP_CONFIG.levels.find(l => l.level === currentLvl + 1);

        if (levelConfig) {
            // "requiredXp" usually means "XP required to REACH this level" or "XP required to finish"
            // Let's assume standard RPG: 
            // Level 1 starts at 0 XP. 
            // Level 2 requires 100 XP.
            // If I have 50 XP, I am Level 1. Progress is 50/100.

            // If fetching from DB config returns "required_xp" for Level N, it likely means total XP needed for N.
            // So range for Level N is [Req(N), Req(N+1)].

            currentLevelXp = levelConfig.requiredXp || 0;
            // If next level config exists, use it. Else roughly +1000 or formula.
            nextLevelXp = nextLevelConfig ? nextLevelConfig.requiredXp : (currentLevelXp + 1000);
        } else {
            // Fallback Formula: XP = (L-1)^2 * 100
            currentLevelXp = Math.pow(currentLvl - 1, 2) * 100;
            nextLevelXp = Math.pow(currentLvl, 2) * 100;
        }

        const totalXp = profile.total_xp || 0; // DB column is total_xp

        // Progress within the level
        const xpInCurrentLevel = Math.max(0, totalXp - currentLevelXp);
        const xpRequiredForLevel = Math.max(1, nextLevelXp - currentLevelXp);

        return {
            current: xpInCurrentLevel,
            required: xpRequiredForLevel,
            percentage: Math.min(100, Math.round((xpInCurrentLevel / xpRequiredForLevel) * 100))
        };
    };

    const xpProgress = getXpProgress();
    const currentLevelData = XP_CONFIG?.levels?.find(l => l.level === (profile?.level || 1)) || { title: 'Novice' };

    return (
        <div className="gamification-view">
            {/* Header */}
            <header className="page-header">
                <div>
                    <h1 className="page-title">
                        <Trophy size={32} style={{ display: 'inline', marginRight: '12px' }} />
                        XP & Achievements
                    </h1>
                    <p className="page-subtitle">
                        Level up through consistent effort and unlock achievements
                    </p>
                </div>
            </header>

            {/* Level Card */}
            <div style={{
                background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.2) 0%, rgba(139, 92, 246, 0.2) 50%, rgba(168, 85, 247, 0.2) 100%)',
                borderRadius: 'var(--radius-xl)',
                padding: '32px',
                marginBottom: '24px',
                border: '1px solid rgba(99, 102, 241, 0.3)',
                position: 'relative',
                overflow: 'hidden'
            }}>
                <div style={{ position: 'relative', zIndex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                        <div>
                            <div style={{
                                fontSize: '14px',
                                textTransform: 'uppercase',
                                letterSpacing: '0.1em',
                                color: 'var(--accent-primary)',
                                marginBottom: '4px'
                            }}>
                                Current Level
                            </div>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px' }}>
                                <span style={{ fontSize: '64px', fontWeight: 800 }}>{profile?.level || 1}</span>
                                <span style={{ fontSize: '24px', color: 'var(--text-secondary)' }}>
                                    {currentLevelData.title}
                                </span>
                            </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <div style={{ fontSize: '48px', marginBottom: '4px' }}>
                                {(profile?.level || 1) >= 10 ? '👑' : (profile?.level || 1) >= 5 ? '⭐' : '🌟'}
                            </div>
                            <div style={{ fontSize: '14px', color: 'var(--text-tertiary)' }}>
                                Total: {profile?.total_xp || 0} XP
                            </div>
                        </div>
                    </div>

                    {/* XP Progress Bar */}
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                            <span style={{ fontSize: '14px' }}>
                                {xpProgress.current} / {xpProgress.required} XP to Level {(profile?.level || 1) + 1}
                            </span>
                            <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--accent-primary)' }}>
                                {xpProgress.percentage}%
                            </span>
                        </div>
                        <div style={{
                            background: 'var(--bg-primary)',
                            borderRadius: 'var(--radius-full)',
                            height: '16px',
                            overflow: 'hidden'
                        }}>
                            <div style={{
                                width: `${xpProgress.percentage}%`,
                                height: '100%',
                                background: 'var(--accent-gradient)',
                                borderRadius: 'var(--radius-full)',
                                transition: 'width 0.5s ease',
                                position: 'relative'
                            }}>
                                <div style={{
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    right: 0,
                                    bottom: 0,
                                    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
                                    animation: 'shimmer 2s infinite'
                                }} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Background decoration */}
                <div style={{
                    position: 'absolute',
                    right: -50,
                    bottom: -50,
                    width: '200px',
                    height: '200px',
                    borderRadius: '50%',
                    background: 'rgba(99, 102, 241, 0.1)',
                    filter: 'blur(40px)'
                }} />
            </div>

            {/* Stats Grid */}
            <div className="stats-grid" style={{ marginBottom: '24px' }}>
                <div className="stat-card">
                    <div className="stat-card-header">
                        <div className="stat-card-icon warning">
                            <Flame size={20} />
                        </div>
                    </div>
                    <div className="stat-card-value">{profile?.streak_current || 0}</div>
                    <div className="stat-card-label">Current Streak</div>
                </div>

                <div className="stat-card">
                    <div className="stat-card-header">
                        <div className="stat-card-icon success">
                            <TrendingUp size={20} />
                        </div>
                    </div>
                    <div className="stat-card-value">{profile?.streak_longest || 0}</div>
                    <div className="stat-card-label">Longest Streak</div>
                </div>

                <div className="stat-card">
                    <div className="stat-card-header">
                        <div className="stat-card-icon primary">
                            <Award size={20} />
                        </div>
                    </div>
                    <div className="stat-card-value">{unlockedBadges.length}</div>
                    <div className="stat-card-label">Badges Earned</div>
                </div>

                <div className="stat-card">
                    <div className="stat-card-header">
                        <div className="stat-card-icon info">
                            <Target size={20} />
                        </div>
                    </div>
                    {/* Assuming tasksCompleted might not be efficiently trackable without a counter, using XP as proxy or mock */}
                    <div className="stat-card-value">{Math.floor((profile?.total_xp || 0) / 50)}</div>
                    <div className="stat-card-label">Approx Tasks</div>
                </div>
            </div>

            {/* Main Content */}
            <div className="grid-2">
                {/* Left - Badges */}
                <div>
                    <div className="card">
                        <div className="card-header">
                            <h2 className="card-title">
                                <Award size={20} />
                                Badges Collection
                            </h2>
                            <span style={{
                                background: 'var(--bg-tertiary)',
                                padding: '4px 12px',
                                borderRadius: 'var(--radius-full)',
                                fontSize: '14px'
                            }}>
                                {unlockedBadges.length}/{BADGES ? Object.keys(BADGES).length : 0}
                            </span>
                        </div>
                        <div className="card-body">
                            {loadingBadges ? (
                                <div className="p-4 text-center">Loading badges...</div>
                            ) : (
                                <div className="badge-grid">
                                    {BADGES && Object.entries(BADGES).map(([key, badge]) => {
                                        const isUnlocked = unlockedBadges.includes(key);
                                        return (
                                            <div
                                                key={key}
                                                className={`badge ${isUnlocked ? '' : 'locked'}`}
                                                title={badge.description}
                                            >
                                                <div className="badge-icon">{badge.icon}</div>
                                                <div className="badge-name">{badge.name}</div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Level Roadmap */}
                    <div className="card" style={{ marginTop: '20px' }}>
                        <div className="card-header">
                            <h2 className="card-title">
                                <Star size={20} />
                                Level Roadmap
                            </h2>
                        </div>
                        <div className="card-body">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                {XP_CONFIG?.levels && XP_CONFIG.levels.slice(0, 10).map((level, i) => {
                                    const isCurrentLevel = level.level === (profile?.level || 1);
                                    const isPassed = level.level < (profile?.level || 1);

                                    return (
                                        <div
                                            key={i}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '12px',
                                                padding: '12px',
                                                background: isCurrentLevel
                                                    ? 'rgba(99, 102, 241, 0.15)'
                                                    : 'var(--bg-tertiary)',
                                                borderRadius: 'var(--radius-md)',
                                                border: isCurrentLevel
                                                    ? '1px solid var(--accent-primary)'
                                                    : '1px solid var(--border-secondary)',
                                                opacity: isPassed ? 0.6 : 1
                                            }}
                                        >
                                            <div style={{
                                                width: '32px',
                                                height: '32px',
                                                borderRadius: '50%',
                                                background: isPassed
                                                    ? 'var(--color-success)'
                                                    : isCurrentLevel
                                                        ? 'var(--accent-gradient)'
                                                        : 'var(--bg-primary)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontWeight: 700,
                                                fontSize: '14px'
                                            }}>
                                                {isPassed ? '✓' : level.level}
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ fontWeight: 600 }}>{level.title}</div>
                                                <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
                                                    {level.requiredXp} XP required
                                                </div>
                                            </div>
                                            {isCurrentLevel && (
                                                <span style={{
                                                    fontSize: '11px',
                                                    padding: '2px 8px',
                                                    background: 'var(--accent-primary)',
                                                    borderRadius: 'var(--radius-full)',
                                                    color: 'white'
                                                }}>
                                                    Current
                                                </span>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right - Challenges & XP Guide */}
                <div>
                    {/* Daily Challenge */}
                    {dailyChallenge && (
                        <div className="card">
                            <div className="card-header">
                                <h2 className="card-title">
                                    🔥 Daily Discomfort Challenge
                                </h2>
                            </div>
                            <div className="card-body">
                                <div style={{
                                    padding: '24px',
                                    background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.15) 0%, rgba(239, 68, 68, 0.1) 100%)',
                                    borderRadius: 'var(--radius-lg)',
                                    border: '1px solid rgba(245, 158, 11, 0.3)',
                                    textAlign: 'center'
                                }}>
                                    <div style={{ fontSize: '48px', marginBottom: '16px' }}>💪</div>
                                    <h3 style={{ marginBottom: '8px' }}>{dailyChallenge.title}</h3>
                                    <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>
                                        Category: {dailyChallenge.category}
                                    </p>
                                    <div style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        padding: '8px 16px',
                                        background: 'var(--bg-primary)',
                                        borderRadius: 'var(--radius-full)'
                                    }}>
                                        <Zap size={16} style={{ color: 'var(--color-warning)' }} />
                                        <span style={{ fontWeight: 600 }}>+{dailyChallenge.xp} XP Reward</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* XP Guide */}
                    <div className="card" style={{ marginTop: '20px' }}>
                        <div className="card-header">
                            <h2 className="card-title">
                                <Zap size={20} />
                                XP Guide
                            </h2>
                        </div>
                        <div className="card-body">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <h4 style={{ color: 'var(--text-secondary)', fontSize: '12px', textTransform: 'uppercase' }}>
                                    Earn XP
                                </h4>
                                {XP_CONFIG?.taskXp && Object.entries(XP_CONFIG.taskXp).map(([difficulty, xp]) => (
                                    <div
                                        key={difficulty}
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            padding: '8px 12px',
                                            background: 'var(--bg-tertiary)',
                                            borderRadius: 'var(--radius-sm)'
                                        }}
                                    >
                                        <span style={{ textTransform: 'capitalize' }}>{difficulty} Task</span>
                                        <span style={{ fontWeight: 600, color: 'var(--color-success)' }}>+{xp} XP</span>
                                    </div>
                                ))}
                                <div
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        padding: '8px 12px',
                                        background: 'var(--bg-tertiary)',
                                        borderRadius: 'var(--radius-sm)'
                                    }}
                                >
                                    <span>Daily Goals Complete</span>
                                    <span style={{ fontWeight: 600, color: 'var(--color-success)' }}>+{XP_CONFIG?.bonuses?.dailyGoalsComplete || 0} XP</span>
                                </div>
                                <div
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        padding: '8px 12px',
                                        background: 'var(--bg-tertiary)',
                                        borderRadius: 'var(--radius-sm)'
                                    }}
                                >
                                    <span>Streak Bonus (per day)</span>
                                    <span style={{ fontWeight: 600, color: 'var(--color-success)' }}>+{XP_CONFIG?.bonuses?.streakDaily || 0} XP</span>
                                </div>

                                <h4 style={{ color: 'var(--text-secondary)', fontSize: '12px', textTransform: 'uppercase', marginTop: '12px' }}>
                                    Penalties
                                </h4>
                                {XP_CONFIG?.penalties && Object.entries(XP_CONFIG.penalties).map(([type, xp]) => (
                                    <div
                                        key={type}
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            padding: '8px 12px',
                                            background: 'rgba(239, 68, 68, 0.1)',
                                            borderRadius: 'var(--radius-sm)'
                                        }}
                                    >
                                        <span style={{ textTransform: 'capitalize' }}>{type.replace(/([A-Z])/g, ' $1')}</span>
                                        <span style={{ fontWeight: 600, color: 'var(--color-danger)' }}>{xp} XP</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* No Zero Day Rule */}
                    <div className="card" style={{ marginTop: '20px' }}>
                        <div className="card-header">
                            <h2 className="card-title">
                                🚫 No Zero Day Rule
                            </h2>
                        </div>
                        <div className="card-body">
                            <div className="ai-insight">
                                <div className="ai-insight-icon">💡</div>
                                <div className="ai-insight-content">
                                    <h4>Every Day Counts</h4>
                                    <p>Complete at least one meaningful task every single day. Zero days break momentum and cost you 30 XP!</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default GamificationView;
