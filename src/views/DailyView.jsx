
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
import { generateDailyTasks, markTaskComplete } from '../services/taskEngine';
import { updateStreak } from '../services/xpService';
import { MOTIVATIONAL_QUOTES } from '../utils/constants';

// Schedule formatted for ScheduleTimeline component
const DEFAULT_SCHEDULE = {
    deepWork: [
        { id: 1, start: '19:00', end: '21:00', title: 'DSA Practice', description: 'Solve LeetCode problems' },
        { id: 2, start: '21:00', end: '23:00', title: 'Project Work', description: 'Build portfolio projects' }
    ],
    college: [
        { id: 3, start: '09:00', end: '12:00', title: 'Lectures', description: 'Attend college classes' },
        { id: 4, start: '14:00', end: '16:30', title: 'Lab', description: 'Practical sessions' }
    ]
};

function DailyView() {
    const { user, profile, fetchProfile } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddTask, setShowAddTask] = useState(false);
    const [quote, setQuote] = useState(null);
    const [currentTime, setCurrentTime] = useState(new Date());

    const isNightTime = currentTime.getHours() >= 19 || currentTime.getHours() < 5;

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 60000); // Update every minute, not every second
        setQuote(MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)]);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        if (user) {
            loadDashboardData();
        }
    }, [user]);

    const loadDashboardData = async () => {
        setLoading(true);
        try {
            // Run tasks + streak in parallel instead of sequentially
            const [dailyTasks] = await Promise.all([
                generateDailyTasks(user.id),
                updateStreak(user.id)
            ]);
            setTasks(dailyTasks);
        } catch (error) {
            console.error('Dashboard load failed:', error);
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

    const handleTaskAdd = (newTask) => {
        setTasks(prev => [...prev, { ...newTask, completed: false, xp: 10 }]);
        setShowAddTask(false);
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
                            <ScheduleTimeline blocks={isNightTime ? DEFAULT_SCHEDULE.deepWork : DEFAULT_SCHEDULE.college} />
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
    );
}

export default DailyView;
