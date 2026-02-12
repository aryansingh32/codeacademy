
import { useState, useEffect } from 'react';
import { User, Award, Flame, Wallet, Settings, LogOut, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useConfig } from '../contexts/ConfigContext';

function ProfileView() {
    const { user, profile, signOut } = useAuth();
    const navigate = useNavigate();

    const { xpConfig } = useConfig();
    const currentLevel = profile?.level || 1;
    const currentXp = profile?.xp || 0;

    // Data-driven level calc
    // levels is an array sorted by level. level 1 is at index 0.
    // requiredXp for level N is the XP needed to REACH it.
    // So current level start XP is levels[currentLevel-1].requiredXp
    // Next level start XP is levels[currentLevel].requiredXp

    // Safety check
    const levels = xpConfig?.levels || [];
    const currentLevelObj = levels.find(l => l.level === currentLevel) || { requiredXp: 0, title: 'Novice' };
    const nextLevelObj = levels.find(l => l.level === currentLevel + 1) || { requiredXp: (currentLevel + 1) * (currentLevel + 1) * 100 }; // Fallback formula

    // Calculate level thresholds based on formula: Level = floor(sqrt(XP / 100)) + 1
    const nextLevel = currentLevel + 1;
    // Prefer config if available, else fallback to formula
    const currentLevelBaseXp = currentLevelObj?.requiredXp ?? (Math.pow(currentLevel - 1, 2) * 100);
    const nextLevelReqXp = nextLevelObj?.requiredXp ?? (Math.pow(currentLevel, 2) * 100);

    // Progress within current level
    const progressPercent = Math.min(100, Math.max(0,
        ((currentXp - currentLevelBaseXp) / (nextLevelReqXp - currentLevelBaseXp)) * 100
    ));

    return (
        <div className="profile-view">
            <header className="page-header">
                <div>
                    <h1 className="page-title"><User size={32} style={{ marginRight: '12px', display: 'inline-block' }} /> My Profile</h1>
                </div>
                <button className="btn btn-secondary" onClick={signOut}>
                    <LogOut size={16} style={{ marginRight: '8px' }} /> Sign Out
                </button>
            </header>

            <div className="grid-2">
                {/* Identity Card */}
                <div className="card profile-card">
                    <div className="card-body" style={{ textAlign: 'center', padding: '32px' }}>
                        <div className="avatar-placeholder" style={{
                            width: '80px', height: '80px', borderRadius: '50%',
                            background: 'var(--accent-primary)', color: 'white',
                            fontSize: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            margin: '0 auto 16px'
                        }}>
                            {profile?.full_name?.[0] || user?.email?.[0]?.toUpperCase()}
                        </div>
                        <h2>{profile?.full_name || 'CodePath Warrior'}</h2>
                        <p style={{ color: 'var(--text-secondary)' }}>{profile?.college_year || 'Student'} Year • {profile?.target_goal?.replace('_', ' ') || 'Goal Set'}</p>

                        <div className="level-badge" style={{ marginTop: '16px' }}>
                            <span style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>Level {currentLevel}</span>
                        </div>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="stats-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div className="card stat-box" style={{ padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        <Flame size={32} color="#f59e0b" style={{ marginBottom: '8px' }} />
                        <h3>{profile?.streak_current || 0}</h3>
                        <span>Day Streak</span>
                    </div>
                    <div className="card stat-box" style={{ padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        <Award size={32} color="#8b5cf6" style={{ marginBottom: '8px' }} />
                        <h3>{profile?.xp || 0}</h3>
                        <span>Total XP</span>
                    </div>
                </div>
            </div>

            {/* Level Progress */}
            <div className="card" style={{ marginTop: '24px' }}>
                <div className="card-header">
                    <h3 className="card-title">Level Progress</h3>
                    <span>{Math.floor(currentXp)} / {nextLevelReqXp} XP</span>
                </div>
                <div className="card-body">
                    <div className="progress-bar-container" style={{ height: '12px' }}>
                        <div className="progress-bar" style={{ width: `${progressPercent}%` }}></div>
                    </div>
                    <p style={{ marginTop: '12px', fontSize: '14px', color: 'var(--text-secondary)' }}>
                        {Math.floor(nextLevelReqXp - currentXp)} XP needed for Level {nextLevel}
                    </p>
                </div>
            </div>

            {/* Menu Links */}
            <div className="card" style={{ marginTop: '24px' }}>
                <div className="card-body" style={{ padding: 0 }}>
                    {[
                        { icon: Wallet, label: 'Wallet & Referrals', path: '/referrals' },
                        { icon: Settings, label: 'Account Settings', path: '/settings' },
                    ].map((item, i) => (
                        <div key={i} className="menu-item" style={{
                            padding: '16px 20px', borderBottom: '1px solid var(--border-primary)',
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                            cursor: 'pointer'
                        }} onClick={() => navigate(item.path)}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <item.icon size={20} color="var(--text-secondary)" />
                                <span>{item.label}</span>
                            </div>
                            <ChevronRight size={16} color="var(--text-tertiary)" />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default ProfileView;
