
import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import {
    LayoutDashboard, BookOpen, CheckCircle2, User,
    Menu, X, LogOut, Code2, Rocket, Award, Wallet
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const MainLayout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
    const { user, profile, signOut } = useAuth();
    const location = useLocation();

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Close sidebar on route change (mobile)
    useEffect(() => {
        if (isMobile) setSidebarOpen(false);
    }, [location, isMobile]);

    const navItems = [
        { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { path: '/tasks', icon: CheckCircle2, label: 'Tasks' },
        { path: '/dsa', icon: Code2, label: 'DSA' },
        { path: '/projects', icon: Rocket, label: 'Projects' },
        { path: '/referrals', icon: Wallet, label: 'Earn' },
        { path: '/profile', icon: User, label: 'Profile' },
    ];

    return (
        <div className="layout-container">
            {/* Desktop Sidebar */}
            {!isMobile && (
                <aside className="desktop-sidebar">
                    <div className="logo-section">
                        <span className="logo-icon">🚀</span>
                        <span className="logo-text">CodePath<br />Academy</span>
                    </div>

                    <nav className="sidebar-nav">
                        {navItems.map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                            >
                                <item.icon size={20} />
                                <span>{item.label}</span>
                            </NavLink>
                        ))}
                    </nav>

                    <button onClick={signOut} className="logout-btn">
                        <LogOut size={18} />
                        <span>Sign Out</span>
                    </button>
                </aside>
            )}

            {/* Mobile Top Bar */}
            {isMobile && (
                <header className="mobile-header">
                    <div className="logo-section">
                        <span className="logo-icon">🚀</span>
                        <span className="logo-text">CodePath</span>
                    </div>
                    <div className="header-actions">
                        <span className="xp-badge">XP {profile?.xp || 0}</span>
                    </div>
                </header>
            )}

            {/* Main Content Area */}
            <main className="main-content-area">
                <Outlet />
            </main>

            {/* Mobile Bottom Navigation */}
            {isMobile && (
                <nav className="mobile-bottom-nav">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}
                        >
                            <item.icon size={24} />
                            <span className="nav-label">{item.label}</span>
                        </NavLink>
                    ))}
                </nav>
            )}
        </div>
    );
};

export default MainLayout;
