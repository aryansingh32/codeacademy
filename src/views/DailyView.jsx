
import { useState, useEffect } from 'react';
import {
    Sun, Moon, Plus, CheckCircle2,
    Clock
} from 'lucide-react';
import { ShimmerDashboard } from '../components/Shimmer';
import { format } from 'date-fns';

import TaskItem from '../components/tasks/TaskItem';
import ScheduleTimeline from '../components/schedule/ScheduleTimeline';
import QuickStats from '../components/dashboard/QuickStats';
import AddTaskModal from '../components/tasks/AddTaskModal';

import { useAuth } from '../contexts/AuthContext';
import { generateDailyTasks, markTaskComplete, updateDailyTasks } from '../services/taskEngine';
import { updateStreak } from '../services/xpService';
import { useConfig } from '../contexts/ConfigContext';

// Schedule formatted for ScheduleTimeline component
// Schedule is now loaded from ConfigContext

function DailyView() {
    const { user, profile, fetchProfile } = useAuth();
    const { defaultSchedule, quotes } = useConfig();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(null);
    const [showAddTask, setShowAddTask] = useState(false);
    const [quote, setQuote] = useState(null);
    const [currentTime, setCurrentTime] = useState(new Date());

    const isNightTime = currentTime.getHours() >= 19 || currentTime.getHours() < 5;

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 60000);
        if (quotes && quotes.length > 0) {
            setQuote(quotes[Math.floor(Math.random() * quotes.length)]);
        }
        return () => clearInterval(timer);
    }, [quotes]);

    useEffect(() => {
        if (user) {
            loadDashboardData();
        } else {
            setLoading(false);
        }
    }, [user]);

    // Safety net: force-exit loading after 25 seconds no matter what
    useEffect(() => {
        if (!loading) return;
        const timeout = setTimeout(() => {
            if (loading) {
                console.warn('[DailyView] Loading timeout — forcing exit');
                setLoading(false);
                setLoadError('Loading took too long. Please check your connection.');
            }
        }, 25000);
        return () => clearTimeout(timeout);
    }, [loading]);

    const loadDashboardData = async () => {
        setLoading(true);
        setLoadError(null);
        try {
            const [dailyTasks] = await Promise.all([
                generateDailyTasks(user.id),
                updateStreak(user.id)
            ]);
            setTasks(dailyTasks || []);
        } catch (error) {
            console.error('Dashboard load failed:', error);
            setLoadError('Failed to load dashboard data. Please try again.');
            setTasks([]);
        } finally {
            setLoading(false);
        }
    };

    const handleTaskComplete = async (taskIndex) => {
        // Optimistic UI update
        const updated = [...tasks];
        updated[taskIndex].completed = !updated[taskIndex].completed;
        setTasks(updated);

        // Call Service
        await markTaskComplete(user.id, taskIndex, tasks);

        // If all completed, update streak/XP (handled in service, but we might want to refresh profile)
        if (updated.every(t => t.completed)) {
            setTimeout(() => fetchProfile(user.id), 1000);
        }
    };

    const handleTaskAdd = async (newTask) => {
        const updatedTasks = [...tasks, { ...newTask, completed: false, xp: 10 }];
        setTasks(updatedTasks);
        setShowAddTask(false);

        // Persist to database
        try {
            await updateDailyTasks(user.id, updatedTasks);
            // Also update session cache
            sessionStorage.setItem('tasks_cache', JSON.stringify({
                updatedTasks,
                timestamp: Date.now()
            }));
        } catch (err) {
            console.error('Failed to save new task to DB:', err);
        }
    };

    const completedTasks = tasks.filter(t => t.completed);
    const completionPercentage = tasks.length > 0
        ? Math.round((completedTasks.length / tasks.length) * 100)
        : 0;

    // Calculate discipline score dynamically from completion rate and streak
    const disciplineScore = Math.min(10, Math.round(
        (completionPercentage / 20) + Math.min(5, (profile?.streak_current || 0) / 2)
    ));

    // Construct simplified stats for QuickStats
    const statsProps = {
        tasks,
        completedTasks,
        streaks: { current: profile?.streak_current || 0, longest: profile?.streak_best || 0 },
        profile,
        disciplineScore
    };

    if (loading) {
        return <ShimmerDashboard />;
    }

    return (
        <>
            {loadError && (
                <div style={{ background: '#ef444420', border: '1px solid #ef4444', borderRadius: '8px', padding: '12px 16px', margin: '0 0 16px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#ef4444' }}>
                    <span>{loadError}</span>
                    <button className="btn btn-sm" style={{ color: '#ef4444', border: '1px solid #ef4444', background: 'transparent' }} onClick={loadDashboardData}>Retry</button>
                </div>
            )}
            <div className="daily-view">
                {/* Page Header */}
                <header className="page-header">
                    <div>
                        <h1 className="page-title">
                            {isNightTime ? <Moon size={32} className="header-icon" /> : <Sun size={32} className="header-icon" />}
                            {isNightTime ? 'Night Mode Active' : 'College Time'}
                        </h1>
                        <p className="page-subtitle">
                            {isNightTime ? 'Deep work session • 7 PM - 3 AM' : 'Mobile learning time • 9 AM - 4:30 PM'}
                        </p>
                    </div>
                    <div className="page-date">
                        <div className="date">{format(currentTime, 'EEEE, MMMM d')}</div>
                        <div className="time">{format(currentTime, 'h:mm a')}</div>
                    </div>
                </header>

                {/* Quick Stats */}
                <QuickStats {...statsProps} />

                {/* Main Grid */}
                <div className="grid-2" style={{ marginTop: '24px' }}>
                    {/* Left Column - Tasks */}
                    <div>
                        {/* Today's Tasks */}
                        <div className="card" style={{ marginTop: '20px' }}>
                            <div className="card-header">
                                <h2 className="card-title">
                                    <CheckCircle2 size={20} />
                                    Today's Tasks
                                </h2>
                                <button className="btn btn-primary btn-sm" onClick={() => setShowAddTask(true)}>
                                    <Plus size={16} />
                                    Add Task
                                </button>
                            </div>
                            <div className="card-body">
                                {/* Progress Bar */}
                                <div style={{ marginBottom: '20px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                        <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                                            Progress: {completedTasks.length}/{tasks.length} completed
                                        </span>
                                        <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--accent-primary)' }}>
                                            {completionPercentage}%
                                        </span>
                                    </div>
                                    <div className="progress-bar-container">
                                        <div className="progress-bar" style={{ width: `${completionPercentage}%` }}></div>
                                    </div>
                                </div>

                                {/* Task List */}
                                <div className="task-list">
                                    {tasks.length === 0 ? (
                                        <div className="empty-state">
                                            <div className="empty-state-icon">📝</div>
                                            <h3 className="empty-state-title">No tasks generated</h3>
                                            <p className="empty-state-text">Relax or add a custom task!</p>
                                        </div>
                                    ) : (
                                        tasks.map((task, index) => (
                                            <div key={index}
                                                className={`task-item ${task.completed ? 'completed' : ''}`}
                                                onClick={() => handleTaskComplete(index)}
                                                style={{ cursor: 'pointer', padding: '12px', marginBottom: '8px', background: 'var(--bg-primary)', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '12px' }}
                                            >
                                                <div className={`checkbox ${task.completed ? 'checked' : ''}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '20px', height: '20px', borderRadius: '50%', border: '2px solid var(--border-primary)', background: task.completed ? 'var(--accent-primary)' : 'transparent', borderColor: task.completed ? 'var(--accent-primary)' : 'var(--border-primary)' }}>
                                                    {task.completed && <CheckCircle2 size={14} color="white" />}
                                                </div>
                                                <div className="task-content">
                                                    <span className="task-title" style={{ textDecoration: task.completed ? 'line-through' : 'none', color: task.completed ? 'var(--text-tertiary)' : 'var(--text-primary)' }}>{task.title}</span>
                                                    {(task.xp) && <span className="task-xp" style={{ fontSize: '10px', marginLeft: '8px', padding: '2px 6px', background: 'rgba(255,215,0,0.1)', color: '#FFD700', borderRadius: '4px' }}>+{task.xp} XP</span>}
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Schedule & More */}
                    <div>
                        {/* Schedule */}
                        <div className="card">
                            <div className="card-header">
                                <h2 className="card-title">
                                    <Clock size={20} />
                                    {isNightTime ? 'Deep Work Schedule' : 'College Schedule'}
                                </h2>
                            </div>
                            <div className="card-body">
                                <ScheduleTimeline blocks={
                                    isNightTime
                                        ? (defaultSchedule?.deepWork)
                                        : (profile?.college_year === '1st' || profile?.college_year === '2nd'
                                            ? defaultSchedule?.college
                                            : defaultSchedule?.deepWork)
                                    // Fallback logic ^ needs refinement based on actual settings, but this is a start. 
                                    // Better: check 'preferred_task_time' or similar if available, otherwise default.
                                } />
                            </div>
                        </div>

                        {/* Streak & Motivation */}
                        <div className="card" style={{ marginTop: '20px' }}>
                            <div className="card-body">
                                <div className="streak-display">
                                    <div className="streak-icon">🔥</div>
                                    <div className="streak-info">
                                        <h3>{profile?.streak_current || 0} Day Streak</h3>
                                        <span>Keep it burning!</span>
                                    </div>
                                </div>
                                {quote && (
                                    <div className="quote-box" style={{ marginTop: '20px', padding: '16px', background: 'var(--bg-primary)', borderRadius: '8px', borderLeft: '3px solid var(--accent-primary)' }}>
                                        <p style={{ fontStyle: 'italic', marginBottom: '8px', color: 'var(--text-secondary)' }}>"{quote.text}"</p>
                                        <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>- {quote.author}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {showAddTask && (
                    <AddTaskModal
                        onClose={() => setShowAddTask(false)}
                        onAdd={handleTaskAdd}
                    />
                )}
            </div>
        </>
    );
}

export default DailyView;
