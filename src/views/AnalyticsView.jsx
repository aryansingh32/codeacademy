import { useState, useEffect, useMemo } from 'react';
import {
    BarChart3, TrendingUp, Target, Zap, Trophy, Flame, Clock,
    CheckCircle2, Code2, Calendar, Users, Activity, PieChart,
    ArrowUp, ArrowDown, Minus, RefreshCw
} from 'lucide-react';
import { Bar, Line, Doughnut, Radar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    RadialLinearScale,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';
import { format, subDays, startOfWeek, endOfWeek, eachDayOfInterval } from 'date-fns';

import {
    getTasks, getGoals, getStreaks, getUserProfile, getDsaProgress,
    getCodingProgress, getFreelancing, getProductivityStats, getDsaCompletionStats,
    getCompletedDsaQuestions
} from '../services/dataService';
import { getQuestionStats } from '../data/dsaQuestions';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    RadialLinearScale,
    Title,
    Tooltip,
    Legend,
    Filler
);

function AnalyticsView({ refreshData }) {
    const [timeRange, setTimeRange] = useState('week'); // 'week', 'month', 'all'
    const [tasks, setTasks] = useState([]);
    const [goals, setGoals] = useState([]);
    const [streaks, setStreaks] = useState(null);
    const [profile, setProfile] = useState(null);
    const [dsaProgress, setDsaProgress] = useState(null);
    const [codingProgress, setCodingProgress] = useState(null);
    const [freelancing, setFreelancing] = useState(null);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = () => {
        setTasks(getTasks());
        setGoals(getGoals());
        setStreaks(getStreaks());
        setProfile(getUserProfile());
        setDsaProgress(getDsaProgress());
        setCodingProgress(getCodingProgress());
        setFreelancing(getFreelancing());
    };

    // Calculate overall stats
    const stats = useMemo(() => {
        const today = format(new Date(), 'yyyy-MM-dd');
        const todayTasks = tasks.filter(t => t.dueDate === today);
        const completedToday = todayTasks.filter(t => t.completed).length;
        const totalCompleted = tasks.filter(t => t.completed).length;
        const completedGoals = goals.filter(g => g.progress >= 100).length;
        const dsaCompleted = Object.keys(getCompletedDsaQuestions()).length;
        const dsaTotal = getQuestionStats().total;

        return {
            todayCompletion: todayTasks.length > 0 ? Math.round((completedToday / todayTasks.length) * 100) : 0,
            totalTasks: tasks.length,
            totalCompleted,
            completedGoals,
            totalGoals: goals.length,
            streak: streaks?.current || 0,
            longestStreak: streaks?.longest || 0,
            level: profile?.level || 1,
            totalXp: profile?.totalXp || 0,
            dsaSolved: dsaCompleted,
            dsaTotal,
            dsaPercentage: dsaTotal > 0 ? Math.round((dsaCompleted / dsaTotal) * 100) : 0,
            flutterScreens: codingProgress?.flutter?.screens || 0,
            springApis: codingProgress?.springboot?.apis || 0,
            proposals: freelancing?.proposalsSent || 0,
            clients: freelancing?.clients?.length || 0
        };
    }, [tasks, goals, streaks, profile, codingProgress, freelancing]);

    // Productivity trend data
    const productivityData = useMemo(() => {
        const days = timeRange === 'week' ? 7 : timeRange === 'month' ? 30 : 90;
        return getProductivityStats(days);
    }, [tasks, timeRange]);

    // Weekly trend chart
    const trendChartData = {
        labels: productivityData.map(d => d.label),
        datasets: [
            {
                label: 'Completed',
                data: productivityData.map(d => d.completed),
                borderColor: 'rgb(99, 102, 241)',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                fill: true,
                tension: 0.4
            },
            {
                label: 'Total',
                data: productivityData.map(d => d.total),
                borderColor: 'rgb(148, 163, 184)',
                backgroundColor: 'rgba(148, 163, 184, 0.1)',
                fill: true,
                tension: 0.4
            }
        ]
    };

    // Category distribution
    const categoryData = useMemo(() => {
        const categories = {};
        tasks.forEach(t => {
            categories[t.category] = (categories[t.category] || 0) + 1;
        });
        return categories;
    }, [tasks]);

    const categoryChartData = {
        labels: Object.keys(categoryData).map(c => c.charAt(0).toUpperCase() + c.slice(1)),
        datasets: [{
            data: Object.values(categoryData),
            backgroundColor: [
                '#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#ec4899', '#8b5cf6', '#06b6d4'
            ],
            borderWidth: 0
        }]
    };

    // DSA topic progress
    const dsaCompletionStats = useMemo(() => getDsaCompletionStats(), []);

    const dsaTopicData = {
        labels: Object.keys(dsaCompletionStats.byTopic).slice(0, 8).map(t =>
            t.charAt(0).toUpperCase() + t.slice(1).replace(/([A-Z])/g, ' $1')
        ),
        datasets: [{
            label: 'Problems Solved',
            data: Object.values(dsaCompletionStats.byTopic).slice(0, 8),
            backgroundColor: 'rgba(99, 102, 241, 0.8)',
            borderRadius: 4
        }]
    };

    // Skills radar chart
    const skillsRadarData = {
        labels: ['DSA', 'Flutter', 'Spring Boot', 'Freelancing', 'Consistency', 'Goals'],
        datasets: [{
            label: 'Progress',
            data: [
                stats.dsaPercentage,
                Math.min(100, stats.flutterScreens * 10),
                Math.min(100, stats.springApis * 10),
                Math.min(100, stats.clients * 20),
                Math.min(100, stats.streak * 10),
                stats.totalGoals > 0 ? Math.round((stats.completedGoals / stats.totalGoals) * 100) : 0
            ],
            backgroundColor: 'rgba(99, 102, 241, 0.2)',
            borderColor: 'rgb(99, 102, 241)',
            pointBackgroundColor: 'rgb(99, 102, 241)',
            pointBorderColor: '#fff',
            pointHoverBackgroundColor: '#fff',
            pointHoverBorderColor: 'rgb(99, 102, 241)'
        }]
    };

    // Calculate trends (compare to previous period)
    const getTrend = (current, previous) => {
        if (previous === 0) return current > 0 ? 'up' : 'neutral';
        const change = ((current - previous) / previous) * 100;
        if (change > 5) return 'up';
        if (change < -5) return 'down';
        return 'neutral';
    };

    const TrendIndicator = ({ trend, value }) => (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '11px',
            color: trend === 'up' ? 'var(--color-success)' : trend === 'down' ? 'var(--color-danger)' : 'var(--text-tertiary)'
        }}>
            {trend === 'up' && <ArrowUp size={12} />}
            {trend === 'down' && <ArrowDown size={12} />}
            {trend === 'neutral' && <Minus size={12} />}
            {value && <span>{value}%</span>}
        </div>
    );

    return (
        <div className="analytics-view">
            {/* Page Header */}
            <header className="page-header">
                <div>
                    <h1 className="page-title">
                        <BarChart3 size={32} style={{ display: 'inline', marginRight: '12px' }} />
                        Analytics Dashboard
                    </h1>
                    <p className="page-subtitle">
                        Power BI-style insights into your productivity and growth
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                    {['week', 'month', 'all'].map(range => (
                        <button
                            key={range}
                            className={`btn ${timeRange === range ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                            onClick={() => setTimeRange(range)}
                        >
                            {range === 'week' ? '7 Days' : range === 'month' ? '30 Days' : 'All Time'}
                        </button>
                    ))}
                    <button className="btn btn-ghost btn-sm" onClick={loadData}>
                        <RefreshCw size={14} />
                    </button>
                </div>
            </header>

            {/* KPI Cards */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '16px',
                marginBottom: '24px'
            }}>
                {/* Today's Completion */}
                <div className="card" style={{ padding: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginBottom: '8px' }}>
                                Today's Completion
                            </div>
                            <div style={{ fontSize: '32px', fontWeight: 700, color: 'var(--accent-primary)' }}>
                                {stats.todayCompletion}%
                            </div>
                        </div>
                        <div style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: 'var(--radius-md)',
                            background: 'rgba(99, 102, 241, 0.15)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <Target size={24} style={{ color: 'var(--accent-primary)' }} />
                        </div>
                    </div>
                    <TrendIndicator trend={getTrend(stats.todayCompletion, 75)} value={Math.abs(stats.todayCompletion - 75)} />
                </div>

                {/* Current Streak */}
                <div className="card" style={{ padding: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginBottom: '8px' }}>
                                Current Streak
                            </div>
                            <div style={{ fontSize: '32px', fontWeight: 700, color: 'var(--color-warning)' }}>
                                {stats.streak}
                            </div>
                            <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
                                Best: {stats.longestStreak} days
                            </div>
                        </div>
                        <div style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: 'var(--radius-md)',
                            background: 'rgba(245, 158, 11, 0.15)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <Flame size={24} style={{ color: 'var(--color-warning)' }} />
                        </div>
                    </div>
                </div>

                {/* DSA Progress */}
                <div className="card" style={{ padding: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginBottom: '8px' }}>
                                DSA Problems
                            </div>
                            <div style={{ fontSize: '32px', fontWeight: 700, color: 'var(--color-success)' }}>
                                {stats.dsaSolved}
                            </div>
                            <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
                                of {stats.dsaTotal} ({stats.dsaPercentage}%)
                            </div>
                        </div>
                        <div style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: 'var(--radius-md)',
                            background: 'rgba(34, 197, 94, 0.15)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <Code2 size={24} style={{ color: 'var(--color-success)' }} />
                        </div>
                    </div>
                </div>

                {/* Level & XP */}
                <div className="card" style={{ padding: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginBottom: '8px' }}>
                                Level
                            </div>
                            <div style={{ fontSize: '32px', fontWeight: 700, color: '#8b5cf6' }}>
                                {stats.level}
                            </div>
                            <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
                                {stats.totalXp} XP Total
                            </div>
                        </div>
                        <div style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: 'var(--radius-md)',
                            background: 'rgba(139, 92, 246, 0.15)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <Trophy size={24} style={{ color: '#8b5cf6' }} />
                        </div>
                    </div>
                </div>

                {/* Tasks Completed */}
                <div className="card" style={{ padding: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginBottom: '8px' }}>
                                Tasks Completed
                            </div>
                            <div style={{ fontSize: '32px', fontWeight: 700, color: '#06b6d4' }}>
                                {stats.totalCompleted}
                            </div>
                            <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
                                of {stats.totalTasks} total
                            </div>
                        </div>
                        <div style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: 'var(--radius-md)',
                            background: 'rgba(6, 182, 212, 0.15)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <CheckCircle2 size={24} style={{ color: '#06b6d4' }} />
                        </div>
                    </div>
                </div>

                {/* Freelancing */}
                <div className="card" style={{ padding: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginBottom: '8px' }}>
                                Client Pipeline
                            </div>
                            <div style={{ fontSize: '32px', fontWeight: 700, color: '#ec4899' }}>
                                {stats.clients}
                            </div>
                            <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
                                {stats.proposals} proposals sent
                            </div>
                        </div>
                        <div style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: 'var(--radius-md)',
                            background: 'rgba(236, 72, 153, 0.15)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <Users size={24} style={{ color: '#ec4899' }} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Charts Row 1 */}
            <div className="grid-2" style={{ marginBottom: '24px' }}>
                {/* Productivity Trend */}
                <div className="card">
                    <div className="card-header">
                        <h2 className="card-title">
                            <TrendingUp size={20} />
                            Productivity Trend
                        </h2>
                    </div>
                    <div className="card-body">
                        <Line
                            data={trendChartData}
                            options={{
                                responsive: true,
                                maintainAspectRatio: true,
                                scales: {
                                    x: {
                                        grid: { display: false },
                                        ticks: { color: 'rgba(255,255,255,0.5)' }
                                    },
                                    y: {
                                        grid: { color: 'rgba(255,255,255,0.1)' },
                                        ticks: { color: 'rgba(255,255,255,0.5)' },
                                        beginAtZero: true
                                    }
                                },
                                plugins: {
                                    legend: {
                                        position: 'bottom',
                                        labels: { color: 'rgba(255,255,255,0.7)' }
                                    }
                                }
                            }}
                        />
                    </div>
                </div>

                {/* Category Distribution */}
                <div className="card">
                    <div className="card-header">
                        <h2 className="card-title">
                            <PieChart size={20} />
                            Task Categories
                        </h2>
                    </div>
                    <div className="card-body" style={{ display: 'flex', justifyContent: 'center' }}>
                        <div style={{ width: '280px' }}>
                            <Doughnut
                                data={categoryChartData}
                                options={{
                                    responsive: true,
                                    maintainAspectRatio: true,
                                    plugins: {
                                        legend: {
                                            position: 'right',
                                            labels: { color: 'rgba(255,255,255,0.7)', padding: 12 }
                                        }
                                    }
                                }}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Charts Row 2 */}
            <div className="grid-2" style={{ marginBottom: '24px' }}>
                {/* DSA Topic Progress */}
                <div className="card">
                    <div className="card-header">
                        <h2 className="card-title">
                            <Code2 size={20} />
                            DSA by Topic
                        </h2>
                    </div>
                    <div className="card-body">
                        <Bar
                            data={dsaTopicData}
                            options={{
                                responsive: true,
                                maintainAspectRatio: true,
                                indexAxis: 'y',
                                scales: {
                                    x: {
                                        grid: { color: 'rgba(255,255,255,0.1)' },
                                        ticks: { color: 'rgba(255,255,255,0.5)' }
                                    },
                                    y: {
                                        grid: { display: false },
                                        ticks: { color: 'rgba(255,255,255,0.5)', font: { size: 10 } }
                                    }
                                },
                                plugins: {
                                    legend: { display: false }
                                }
                            }}
                        />
                    </div>
                </div>

                {/* Skills Radar */}
                <div className="card">
                    <div className="card-header">
                        <h2 className="card-title">
                            <Activity size={20} />
                            Skills Overview
                        </h2>
                    </div>
                    <div className="card-body" style={{ display: 'flex', justifyContent: 'center' }}>
                        <div style={{ width: '300px' }}>
                            <Radar
                                data={skillsRadarData}
                                options={{
                                    responsive: true,
                                    maintainAspectRatio: true,
                                    scales: {
                                        r: {
                                            angleLines: { color: 'rgba(255,255,255,0.1)' },
                                            grid: { color: 'rgba(255,255,255,0.1)' },
                                            pointLabels: { color: 'rgba(255,255,255,0.7)' },
                                            ticks: { display: false },
                                            min: 0,
                                            max: 100
                                        }
                                    },
                                    plugins: {
                                        legend: { display: false }
                                    }
                                }}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Goals Progress */}
            <div className="card">
                <div className="card-header">
                    <h2 className="card-title">
                        <Target size={20} />
                        Goals Progress
                    </h2>
                    <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                        {stats.completedGoals} of {stats.totalGoals} completed
                    </span>
                </div>
                <div className="card-body">
                    {goals.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-tertiary)' }}>
                            No goals set yet. Add goals to track your progress!
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
                            {goals.slice(0, 6).map(goal => (
                                <div
                                    key={goal.id}
                                    style={{
                                        padding: '16px',
                                        background: 'var(--bg-tertiary)',
                                        borderRadius: 'var(--radius-md)',
                                        border: '1px solid var(--border-secondary)'
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                        <span style={{ fontWeight: 500, fontSize: '14px' }}>{goal.title}</span>
                                        <span style={{
                                            fontSize: '12px',
                                            fontWeight: 600,
                                            color: goal.progress >= 100 ? 'var(--color-success)' : 'var(--accent-primary)'
                                        }}>
                                            {goal.progress}%
                                        </span>
                                    </div>
                                    <div style={{
                                        height: '8px',
                                        background: 'var(--bg-primary)',
                                        borderRadius: '4px',
                                        overflow: 'hidden'
                                    }}>
                                        <div style={{
                                            width: `${Math.min(100, goal.progress)}%`,
                                            height: '100%',
                                            background: goal.progress >= 100
                                                ? 'var(--color-success)'
                                                : 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))',
                                            transition: 'width 0.3s ease'
                                        }} />
                                    </div>
                                    <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', marginTop: '4px' }}>
                                        {goal.type} goal • Due: {goal.deadline ? format(new Date(goal.deadline), 'MMM d') : 'No deadline'}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default AnalyticsView;
