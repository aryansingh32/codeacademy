import { useState, useEffect } from 'react';
import {
    TrendingUp, Target, CheckCircle2, Clock, Calendar,
    Zap, Award, BarChart3, ArrowUp, ArrowDown
} from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend
} from 'chart.js';

import {
    getTasks, getGoals, getUserProfile, getStreaks,
    getDsaProgress, getCodingProgress, getFreelancing
} from '../services/dataService';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend
);

function MonthlyView({ refreshData }) {
    const [tasks, setTasks] = useState([]);
    const [goals, setGoals] = useState([]);
    const [profile, setProfile] = useState(null);
    const [dsaProgress, setDsaProgress] = useState(null);
    const [codingProgress, setCodingProgress] = useState(null);
    const [freelancing, setFreelancing] = useState(null);
    const [monthStats, setMonthStats] = useState({});

    const today = new Date();
    const monthStart = startOfMonth(today);
    const monthEnd = endOfMonth(today);
    const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = () => {
        const allTasks = getTasks();
        const monthTasks = allTasks.filter(t => {
            const taskDate = new Date(t.dueDate);
            return taskDate >= monthStart && taskDate <= monthEnd;
        });
        setTasks(monthTasks);
        setGoals(getGoals().filter(g => g.type === 'monthly'));
        setProfile(getUserProfile());
        setDsaProgress(getDsaProgress());
        setCodingProgress(getCodingProgress());
        setFreelancing(getFreelancing());

        // Calculate month stats
        const completed = monthTasks.filter(t => t.completed).length;
        const totalHours = monthTasks.reduce((sum, t) => sum + (t.actualTime || 0), 0) / 60;

        setMonthStats({
            totalTasks: monthTasks.length,
            completed,
            pending: monthTasks.length - completed,
            completionRate: monthTasks.length > 0 ? Math.round((completed / monthTasks.length) * 100) : 0,
            hoursWorked: Math.round(totalHours)
        });
    };

    // Weekly breakdown for bar chart
    const getWeeklyBreakdown = () => {
        const weeks = [[], [], [], [], []];
        tasks.forEach(task => {
            const day = new Date(task.dueDate).getDate();
            const weekIndex = Math.floor((day - 1) / 7);
            if (weekIndex < 5) {
                weeks[weekIndex].push(task);
            }
        });

        return weeks.map((week, index) => ({
            label: `Week ${index + 1}`,
            total: week.length,
            completed: week.filter(t => t.completed).length
        }));
    };

    const weeklyData = getWeeklyBreakdown();

    const barChartData = {
        labels: weeklyData.map(w => w.label),
        datasets: [
            {
                label: 'Completed',
                data: weeklyData.map(w => w.completed),
                backgroundColor: 'rgba(99, 102, 241, 0.8)',
                borderRadius: 8
            },
            {
                label: 'Total',
                data: weeklyData.map(w => w.total),
                backgroundColor: 'rgba(99, 102, 241, 0.2)',
                borderRadius: 8
            }
        ]
    };

    const barChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top',
                labels: {
                    color: '#a1a1aa'
                }
            }
        },
        scales: {
            x: {
                grid: { display: false },
                ticks: { color: '#71717a' }
            },
            y: {
                grid: { color: 'rgba(255,255,255,0.05)' },
                ticks: { color: '#71717a' }
            }
        }
    };

    // Category distribution
    const categoryData = {
        labels: ['DSA', 'Flutter', 'Spring Boot', 'Portfolio', 'Freelancing', 'LinkedIn', 'Communication'],
        datasets: [{
            data: [
                tasks.filter(t => t.category === 'dsa').length,
                tasks.filter(t => t.category === 'flutter').length,
                tasks.filter(t => t.category === 'springboot').length,
                tasks.filter(t => t.category === 'portfolio').length,
                tasks.filter(t => t.category === 'freelancing').length,
                tasks.filter(t => t.category === 'linkedin').length,
                tasks.filter(t => t.category === 'communication').length
            ],
            backgroundColor: [
                '#f59e0b', '#3b82f6', '#22c55e', '#ec4899',
                '#14b8a6', '#0077b5', '#f97316'
            ],
            borderWidth: 0
        }]
    };

    const doughnutOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'right',
                labels: {
                    color: '#a1a1aa',
                    padding: 12,
                    usePointStyle: true
                }
            }
        },
        cutout: '65%'
    };

    return (
        <div className="monthly-view">
            {/* Header */}
            <header className="page-header">
                <div>
                    <h1 className="page-title">
                        <Calendar size={32} style={{ display: 'inline', marginRight: '12px' }} />
                        {format(today, 'MMMM yyyy')}
                    </h1>
                    <p className="page-subtitle">
                        Monthly transformation summary
                    </p>
                </div>
            </header>

            {/* Stats Overview */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-card-header">
                        <div className="stat-card-icon primary">
                            <CheckCircle2 size={20} />
                        </div>
                        <span className={`stat-card-trend ${monthStats.completionRate >= 70 ? 'up' : 'down'}`}>
                            {monthStats.completionRate >= 70 ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                            {monthStats.completionRate}%
                        </span>
                    </div>
                    <div className="stat-card-value">{monthStats.completed}</div>
                    <div className="stat-card-label">Tasks Completed</div>
                </div>

                <div className="stat-card">
                    <div className="stat-card-header">
                        <div className="stat-card-icon warning">
                            <Zap size={20} />
                        </div>
                    </div>
                    <div className="stat-card-value">{dsaProgress?.totalSolved || 0}</div>
                    <div className="stat-card-label">DSA Problems Solved</div>
                </div>

                <div className="stat-card">
                    <div className="stat-card-header">
                        <div className="stat-card-icon success">
                            <Clock size={20} />
                        </div>
                    </div>
                    <div className="stat-card-value">{monthStats.hoursWorked || 0}h</div>
                    <div className="stat-card-label">Hours Worked</div>
                </div>

                <div className="stat-card">
                    <div className="stat-card-header">
                        <div className="stat-card-icon info">
                            <Award size={20} />
                        </div>
                    </div>
                    <div className="stat-card-value">Lvl {profile?.level || 1}</div>
                    <div className="stat-card-label">Current Level</div>
                </div>
            </div>

            {/* Main Content */}
            <div className="grid-2" style={{ marginTop: '24px' }}>
                {/* Left Column */}
                <div>
                    {/* Weekly Breakdown Chart */}
                    <div className="card">
                        <div className="card-header">
                            <h2 className="card-title">
                                <BarChart3 size={20} />
                                Weekly Breakdown
                            </h2>
                        </div>
                        <div className="card-body">
                            <div className="chart-container">
                                <Bar data={barChartData} options={barChartOptions} />
                            </div>
                        </div>
                    </div>

                    {/* Monthly Goals */}
                    <div className="card" style={{ marginTop: '20px' }}>
                        <div className="card-header">
                            <h2 className="card-title">
                                <Target size={20} />
                                Monthly Goals
                            </h2>
                        </div>
                        <div className="card-body">
                            {goals.length === 0 ? (
                                <div style={{ textAlign: 'center', color: 'var(--text-tertiary)', padding: '20px' }}>
                                    No monthly goals set. Add goals from the Goals page.
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    {goals.map(goal => (
                                        <div key={goal.id} style={{
                                            padding: '16px',
                                            background: 'var(--bg-tertiary)',
                                            borderRadius: 'var(--radius-lg)',
                                            border: goal.progress >= 100
                                                ? '1px solid var(--color-success)'
                                                : '1px solid var(--border-secondary)'
                                        }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                                                <div>
                                                    <h4 style={{ fontWeight: 600, marginBottom: '4px' }}>{goal.title}</h4>
                                                    <span style={{
                                                        fontSize: '12px',
                                                        color: 'var(--text-tertiary)',
                                                        textTransform: 'capitalize'
                                                    }}>
                                                        {goal.category}
                                                    </span>
                                                </div>
                                                <span style={{
                                                    fontSize: '20px',
                                                    fontWeight: 700,
                                                    color: goal.progress >= 100 ? 'var(--color-success)' : 'var(--accent-primary)'
                                                }}>
                                                    {goal.progress}%
                                                </span>
                                            </div>
                                            <div className="progress-bar-container">
                                                <div
                                                    className="progress-bar"
                                                    style={{
                                                        width: `${Math.min(100, goal.progress)}%`,
                                                        background: goal.progress >= 100
                                                            ? 'var(--color-success)'
                                                            : 'var(--accent-gradient)'
                                                    }}
                                                ></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column */}
                <div>
                    {/* Category Distribution */}
                    <div className="card">
                        <div className="card-header">
                            <h2 className="card-title">
                                <TrendingUp size={20} />
                                Task Distribution
                            </h2>
                        </div>
                        <div className="card-body">
                            <div style={{ height: '250px' }}>
                                <Doughnut data={categoryData} options={doughnutOptions} />
                            </div>
                        </div>
                    </div>

                    {/* Skill Progress */}
                    <div className="card" style={{ marginTop: '20px' }}>
                        <div className="card-header">
                            <h2 className="card-title">
                                <Zap size={20} />
                                Skill Progress
                            </h2>
                        </div>
                        <div className="card-body">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                {/* DSA */}
                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            🧮 DSA
                                        </span>
                                        <span style={{ fontWeight: 600, color: 'var(--color-dsa)' }}>
                                            {dsaProgress?.totalSolved || 0} problems
                                        </span>
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                                        <div style={{
                                            padding: '8px',
                                            background: 'rgba(34, 197, 94, 0.1)',
                                            borderRadius: 'var(--radius-sm)',
                                            textAlign: 'center'
                                        }}>
                                            <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-success)' }}>
                                                {dsaProgress?.problemsByDifficulty?.easy || 0}
                                            </div>
                                            <div style={{ fontSize: '10px', color: 'var(--text-tertiary)' }}>Easy</div>
                                        </div>
                                        <div style={{
                                            padding: '8px',
                                            background: 'rgba(245, 158, 11, 0.1)',
                                            borderRadius: 'var(--radius-sm)',
                                            textAlign: 'center'
                                        }}>
                                            <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-warning)' }}>
                                                {dsaProgress?.problemsByDifficulty?.medium || 0}
                                            </div>
                                            <div style={{ fontSize: '10px', color: 'var(--text-tertiary)' }}>Medium</div>
                                        </div>
                                        <div style={{
                                            padding: '8px',
                                            background: 'rgba(239, 68, 68, 0.1)',
                                            borderRadius: 'var(--radius-sm)',
                                            textAlign: 'center'
                                        }}>
                                            <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-danger)' }}>
                                                {dsaProgress?.problemsByDifficulty?.hard || 0}
                                            </div>
                                            <div style={{ fontSize: '10px', color: 'var(--text-tertiary)' }}>Hard</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Flutter */}
                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            📱 Flutter
                                        </span>
                                        <span style={{ fontWeight: 600, color: 'var(--color-flutter)' }}>
                                            {codingProgress?.flutter?.screens || 0} screens
                                        </span>
                                    </div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
                                        {codingProgress?.flutter?.widgets || 0} widgets built
                                    </div>
                                </div>

                                {/* Spring Boot */}
                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            ☕ Spring Boot
                                        </span>
                                        <span style={{ fontWeight: 600, color: 'var(--color-springboot)' }}>
                                            {codingProgress?.springboot?.apis || 0} APIs
                                        </span>
                                    </div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
                                        {codingProgress?.springboot?.services || 0} services created
                                    </div>
                                </div>

                                {/* Freelancing */}
                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            💼 Freelancing
                                        </span>
                                        <span style={{ fontWeight: 600, color: 'var(--color-freelancing)' }}>
                                            {freelancing?.proposalsSent || 0} proposals
                                        </span>
                                    </div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
                                        {freelancing?.responses || 0} responses • {freelancing?.clients?.length || 0} clients
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Transformation Summary */}
                    <div className="card" style={{ marginTop: '20px' }}>
                        <div className="card-header">
                            <h2 className="card-title">
                                🚀 Transformation Summary
                            </h2>
                        </div>
                        <div className="card-body">
                            <div style={{
                                padding: '20px',
                                background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%)',
                                borderRadius: 'var(--radius-lg)',
                                border: '1px solid rgba(99, 102, 241, 0.2)',
                                textAlign: 'center'
                            }}>
                                <div style={{ fontSize: '48px', marginBottom: '12px' }}>
                                    {monthStats.completionRate >= 80 ? '🏆' :
                                        monthStats.completionRate >= 60 ? '💪' :
                                            monthStats.completionRate >= 40 ? '📈' : '🌱'}
                                </div>
                                <h3 style={{ fontSize: '18px', marginBottom: '8px' }}>
                                    {monthStats.completionRate >= 80 ? 'Outstanding Progress!' :
                                        monthStats.completionRate >= 60 ? 'Great Work!' :
                                            monthStats.completionRate >= 40 ? 'Building Momentum' : 'Just Getting Started'}
                                </h3>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                                    You've completed {monthStats.completed} tasks this month and are on Level {profile?.level || 1}.
                                    Keep pushing forward!
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default MonthlyView;
