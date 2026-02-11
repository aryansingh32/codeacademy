import { useState, useEffect } from 'react';
import { Calendar, TrendingUp, CheckCircle2, Clock, Target, BarChart3 } from 'lucide-react';
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isToday, isSameDay } from 'date-fns';
import { Line, Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';

import { getProductivityStats, getTasks, getGoals, getStreaks, getUserProfile } from '../services/dataService';
import { generateWeeklyInsights } from '../services/geminiService';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

function WeeklyView({ refreshData }) {
    const [weekStats, setWeekStats] = useState([]);
    const [weeklyInsight, setWeeklyInsight] = useState('');
    const [loadingInsight, setLoadingInsight] = useState(true);
    const [selectedDay, setSelectedDay] = useState(new Date());
    const [goals, setGoals] = useState([]);
    const [categoryStats, setCategoryStats] = useState({});

    const today = new Date();
    const weekStart = startOfWeek(today, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(today, { weekStartsOn: 1 });
    const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

    useEffect(() => {
        loadData();
        loadWeeklyInsight();
    }, []);

    const loadData = () => {
        const stats = getProductivityStats(7);
        setWeekStats(stats);
        setGoals(getGoals().filter(g => g.type === 'weekly'));

        // Calculate category stats
        const tasks = getTasks();
        const thisWeekTasks = tasks.filter(t => {
            const taskDate = new Date(t.dueDate);
            return taskDate >= weekStart && taskDate <= weekEnd;
        });

        const catStats = {};
        thisWeekTasks.forEach(task => {
            if (!catStats[task.category]) {
                catStats[task.category] = { total: 0, completed: 0 };
            }
            catStats[task.category].total++;
            if (task.completed) catStats[task.category].completed++;
        });
        setCategoryStats(catStats);
    };

    const loadWeeklyInsight = async () => {
        setLoadingInsight(true);
        try {
            const stats = getProductivityStats(7);
            const streaks = getStreaks();
            const goals = getGoals();

            const insight = await generateWeeklyInsights({
                weeklyStats: stats,
                goals,
                streaks,
                topCategory: 'DSA',
                weakestCategory: 'Communication'
            });

            setWeeklyInsight(insight);
        } catch (error) {
            setWeeklyInsight('Stay consistent this week! Focus on completing your daily targets.');
        }
        setLoadingInsight(false);
    };

    const chartData = {
        labels: weekStats.map(d => d.label),
        datasets: [
            {
                label: 'Completion Rate',
                data: weekStats.map(d => d.percentage),
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#6366f1',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 6
            }
        ]
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false
            },
            tooltip: {
                backgroundColor: 'rgba(26, 26, 36, 0.95)',
                titleColor: '#fff',
                bodyColor: '#a1a1aa',
                borderColor: 'rgba(255,255,255,0.1)',
                borderWidth: 1,
                padding: 12,
                displayColors: false,
                callbacks: {
                    label: (context) => `${context.parsed.y}% completed`
                }
            }
        },
        scales: {
            x: {
                grid: {
                    display: false
                },
                ticks: {
                    color: '#71717a'
                }
            },
            y: {
                min: 0,
                max: 100,
                grid: {
                    color: 'rgba(255,255,255,0.05)'
                },
                ticks: {
                    color: '#71717a',
                    callback: (value) => `${value}%`
                }
            }
        }
    };

    const totalTasks = weekStats.reduce((sum, d) => sum + d.total, 0);
    const completedTasks = weekStats.reduce((sum, d) => sum + d.completed, 0);
    const avgCompletion = weekStats.length > 0
        ? Math.round(weekStats.reduce((sum, d) => sum + d.percentage, 0) / weekStats.length)
        : 0;

    return (
        <div className="weekly-view">
            {/* Header */}
            <header className="page-header">
                <div>
                    <h1 className="page-title">
                        <Calendar size={32} style={{ display: 'inline', marginRight: '12px' }} />
                        Weekly Overview
                    </h1>
                    <p className="page-subtitle">
                        {format(weekStart, 'MMM d')} - {format(weekEnd, 'MMM d, yyyy')}
                    </p>
                </div>
            </header>

            {/* Week Stats Cards */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-card-header">
                        <div className="stat-card-icon primary">
                            <CheckCircle2 size={20} />
                        </div>
                        {avgCompletion >= 70 && (
                            <span className="stat-card-trend up">
                                <TrendingUp size={14} />
                                Great
                            </span>
                        )}
                    </div>
                    <div className="stat-card-value">{avgCompletion}%</div>
                    <div className="stat-card-label">Avg. Completion Rate</div>
                </div>

                <div className="stat-card">
                    <div className="stat-card-header">
                        <div className="stat-card-icon success">
                            <Target size={20} />
                        </div>
                    </div>
                    <div className="stat-card-value">{completedTasks}/{totalTasks}</div>
                    <div className="stat-card-label">Tasks Completed</div>
                </div>

                <div className="stat-card">
                    <div className="stat-card-header">
                        <div className="stat-card-icon warning">
                            <Clock size={20} />
                        </div>
                    </div>
                    <div className="stat-card-value">{goals.filter(g => g.progress >= 100).length}/{goals.length}</div>
                    <div className="stat-card-label">Weekly Goals Done</div>
                </div>

                <div className="stat-card">
                    <div className="stat-card-header">
                        <div className="stat-card-icon info">
                            <BarChart3 size={20} />
                        </div>
                    </div>
                    <div className="stat-card-value">{Math.round((completedTasks / (totalTasks || 1)) * 100)}%</div>
                    <div className="stat-card-label">Overall Progress</div>
                </div>
            </div>

            {/* Main Content */}
            <div className="grid-2" style={{ marginTop: '24px' }}>
                {/* Left - Chart & Calendar */}
                <div>
                    {/* Weekly Chart */}
                    <div className="card">
                        <div className="card-header">
                            <h2 className="card-title">
                                <TrendingUp size={20} />
                                Weekly Consistency
                            </h2>
                        </div>
                        <div className="card-body">
                            <div className="chart-container">
                                <Line data={chartData} options={chartOptions} />
                            </div>
                        </div>
                    </div>

                    {/* Week Calendar */}
                    <div className="card" style={{ marginTop: '20px' }}>
                        <div className="card-header">
                            <h2 className="card-title">
                                <Calendar size={20} />
                                This Week
                            </h2>
                        </div>
                        <div className="card-body">
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(7, 1fr)',
                                gap: '8px'
                            }}>
                                {weekDays.map((day, index) => {
                                    const stat = weekStats.find(s => s.date === format(day, 'yyyy-MM-dd'));
                                    const isCurrentDay = isToday(day);
                                    const isPast = day < new Date().setHours(0, 0, 0, 0);

                                    return (
                                        <div
                                            key={index}
                                            onClick={() => setSelectedDay(day)}
                                            style={{
                                                padding: '16px 8px',
                                                textAlign: 'center',
                                                borderRadius: 'var(--radius-md)',
                                                background: isCurrentDay
                                                    ? 'var(--accent-gradient)'
                                                    : isSameDay(day, selectedDay)
                                                        ? 'var(--bg-card-hover)'
                                                        : 'var(--bg-tertiary)',
                                                border: isCurrentDay ? 'none' : '1px solid var(--border-secondary)',
                                                cursor: 'pointer',
                                                transition: 'all 0.2s ease'
                                            }}
                                        >
                                            <div style={{
                                                fontSize: '12px',
                                                color: isCurrentDay ? 'white' : 'var(--text-tertiary)',
                                                marginBottom: '4px'
                                            }}>
                                                {format(day, 'EEE')}
                                            </div>
                                            <div style={{
                                                fontSize: '18px',
                                                fontWeight: 700,
                                                color: isCurrentDay ? 'white' : 'var(--text-primary)'
                                            }}>
                                                {format(day, 'd')}
                                            </div>
                                            <div style={{
                                                fontSize: '11px',
                                                color: isCurrentDay ? 'rgba(255,255,255,0.8)' : 'var(--text-tertiary)',
                                                marginTop: '4px'
                                            }}>
                                                {stat ? `${stat.percentage}%` : isPast ? '0%' : '—'}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right - Insights & Goals */}
                <div>
                    {/* AI Insight */}
                    <div className="card">
                        <div className="card-header">
                            <h2 className="card-title">
                                🤖 Weekly Insights
                            </h2>
                        </div>
                        <div className="card-body">
                            {loadingInsight ? (
                                <div className="loading">
                                    <div className="spinner"></div>
                                </div>
                            ) : (
                                <div style={{
                                    whiteSpace: 'pre-wrap',
                                    color: 'var(--text-secondary)',
                                    lineHeight: 1.7
                                }}>
                                    {weeklyInsight}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Category Breakdown */}
                    <div className="card" style={{ marginTop: '20px' }}>
                        <div className="card-header">
                            <h2 className="card-title">
                                <BarChart3 size={20} />
                                Category Breakdown
                            </h2>
                        </div>
                        <div className="card-body">
                            {Object.entries(categoryStats).length === 0 ? (
                                <div style={{ textAlign: 'center', color: 'var(--text-tertiary)', padding: '20px' }}>
                                    No tasks this week yet
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    {Object.entries(categoryStats).map(([category, stats]) => {
                                        const percentage = Math.round((stats.completed / stats.total) * 100);
                                        return (
                                            <div key={category}>
                                                <div style={{
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    marginBottom: '6px',
                                                    fontSize: '14px'
                                                }}>
                                                    <span style={{ textTransform: 'capitalize' }}>{category}</span>
                                                    <span style={{ color: 'var(--text-tertiary)' }}>
                                                        {stats.completed}/{stats.total} ({percentage}%)
                                                    </span>
                                                </div>
                                                <div className="progress-bar-container" style={{ height: '8px' }}>
                                                    <div
                                                        className="progress-bar"
                                                        style={{
                                                            width: `${percentage}%`,
                                                            background: `var(--color-${category})`
                                                        }}
                                                    ></div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Weekly Goals */}
                    <div className="card" style={{ marginTop: '20px' }}>
                        <div className="card-header">
                            <h2 className="card-title">
                                <Target size={20} />
                                Weekly Goals
                            </h2>
                        </div>
                        <div className="card-body">
                            {goals.length === 0 ? (
                                <div style={{ textAlign: 'center', color: 'var(--text-tertiary)', padding: '20px' }}>
                                    No weekly goals set. Add goals from the Goals page.
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    {goals.map(goal => (
                                        <div key={goal.id} style={{
                                            padding: '12px',
                                            background: 'var(--bg-tertiary)',
                                            borderRadius: 'var(--radius-md)',
                                            border: '1px solid var(--border-secondary)'
                                        }}>
                                            <div style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                marginBottom: '8px'
                                            }}>
                                                <span style={{ fontWeight: 500 }}>{goal.title}</span>
                                                <span style={{
                                                    fontSize: '12px',
                                                    color: goal.progress >= 100 ? 'var(--color-success)' : 'var(--text-tertiary)'
                                                }}>
                                                    {goal.progress}%
                                                </span>
                                            </div>
                                            <div className="progress-bar-container" style={{ height: '6px' }}>
                                                <div
                                                    className="progress-bar"
                                                    style={{ width: `${Math.min(100, goal.progress)}%` }}
                                                ></div>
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
    );
}

export default WeeklyView;
