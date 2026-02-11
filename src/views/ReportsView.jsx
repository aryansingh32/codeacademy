import { useState, useEffect } from 'react';
import {
    FileText, Calendar, TrendingUp, Download,
    BarChart3, Clock, Target, Brain
} from 'lucide-react';
import { format } from 'date-fns';

import {
    getReports, getTasks, getUserProfile, getStreaks,
    calculateDisciplineScore, getProductivityStats, addDailyReport
} from '../services/dataService';
import { generateDailyReport } from '../services/geminiService';

function ReportsView({ refreshData }) {
    const [reports, setReports] = useState({ daily: [], weekly: [], monthly: [] });
    const [activeTab, setActiveTab] = useState('daily');
    const [generating, setGenerating] = useState(false);
    const [todayReport, setTodayReport] = useState(null);

    useEffect(() => {
        loadData();
        checkTodayReport();
    }, []);

    const loadData = () => {
        setReports(getReports());
    };

    const checkTodayReport = () => {
        const reports = getReports();
        const today = format(new Date(), 'yyyy-MM-dd');
        const existing = reports.daily.find(r => r.date === today);
        setTodayReport(existing);
    };

    const handleGenerateReport = async () => {
        setGenerating(true);
        try {
            const tasks = getTasks().filter(t => t.dueDate === format(new Date(), 'yyyy-MM-dd'));
            const profile = getUserProfile();
            const disciplineScore = calculateDisciplineScore();

            const completed = tasks.filter(t => t.completed);
            const hoursWorked = tasks.reduce((sum, t) => sum + (t.actualTime || 0), 0) / 60;

            const aiReport = await generateDailyReport({
                tasks,
                hoursWorked,
                dsaProblemsSolved: 0,
                codingProgress: 'N/A',
                disciplineScore
            });

            const report = {
                tasksCompleted: completed.length,
                totalTasks: tasks.length,
                hoursWorked: Math.round(hoursWorked * 10) / 10,
                disciplineScore,
                aiSummary: aiReport,
                completionRate: tasks.length > 0 ? Math.round((completed.length / tasks.length) * 100) : 0
            };

            addDailyReport(report);
            loadData();
            setTodayReport(report);
        } catch (error) {
            console.error('Failed to generate report:', error);
        }
        setGenerating(false);
    };

    const weeklyStats = getProductivityStats(7);
    const avgCompletion = weeklyStats.length > 0
        ? Math.round(weeklyStats.reduce((sum, d) => sum + d.percentage, 0) / weeklyStats.length)
        : 0;

    return (
        <div className="reports-view">
            {/* Header */}
            <header className="page-header">
                <div>
                    <h1 className="page-title">
                        <FileText size={32} style={{ display: 'inline', marginRight: '12px' }} />
                        Reports & Analytics
                    </h1>
                    <p className="page-subtitle">
                        Track your progress with daily, weekly, and monthly reports
                    </p>
                </div>
                <button
                    className="btn btn-primary"
                    onClick={handleGenerateReport}
                    disabled={generating}
                >
                    {generating ? (
                        <>
                            <div className="spinner" style={{ width: '16px', height: '16px' }}></div>
                            Generating...
                        </>
                    ) : (
                        <>
                            <Brain size={18} />
                            Generate Today's Report
                        </>
                    )}
                </button>
            </header>

            {/* Today's Report Card */}
            <div className="card" style={{ marginBottom: '24px' }}>
                <div className="card-header">
                    <h2 className="card-title">
                        📊 Today's Report - {format(new Date(), 'MMMM d, yyyy')}
                    </h2>
                </div>
                <div className="card-body">
                    {todayReport ? (
                        <div>
                            {/* Stats Summary */}
                            <div className="stats-grid" style={{ marginBottom: '24px' }}>
                                <div className="stat-card">
                                    <div className="stat-card-header">
                                        <div className="stat-card-icon success">
                                            <Target size={20} />
                                        </div>
                                    </div>
                                    <div className="stat-card-value">{todayReport.completionRate}%</div>
                                    <div className="stat-card-label">Completion Rate</div>
                                </div>

                                <div className="stat-card">
                                    <div className="stat-card-header">
                                        <div className="stat-card-icon primary">
                                            <BarChart3 size={20} />
                                        </div>
                                    </div>
                                    <div className="stat-card-value">{todayReport.tasksCompleted}/{todayReport.totalTasks}</div>
                                    <div className="stat-card-label">Tasks Done</div>
                                </div>

                                <div className="stat-card">
                                    <div className="stat-card-header">
                                        <div className="stat-card-icon warning">
                                            <Clock size={20} />
                                        </div>
                                    </div>
                                    <div className="stat-card-value">{todayReport.hoursWorked}h</div>
                                    <div className="stat-card-label">Hours Worked</div>
                                </div>

                                <div className="stat-card">
                                    <div className="stat-card-header">
                                        <div className="stat-card-icon info">
                                            <Brain size={20} />
                                        </div>
                                    </div>
                                    <div className="stat-card-value">{todayReport.disciplineScore}/10</div>
                                    <div className="stat-card-label">Discipline Score</div>
                                </div>
                            </div>

                            {/* AI Summary */}
                            {todayReport.aiSummary && (
                                <div style={{
                                    padding: '20px',
                                    background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%)',
                                    borderRadius: 'var(--radius-lg)',
                                    border: '1px solid rgba(99, 102, 241, 0.3)'
                                }}>
                                    <h4 style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        🤖 AI Analysis
                                    </h4>
                                    <div style={{ whiteSpace: 'pre-wrap', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                                        {todayReport.aiSummary}
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="empty-state">
                            <div className="empty-state-icon">📝</div>
                            <h3 className="empty-state-title">No report generated yet</h3>
                            <p className="empty-state-text">
                                Generate your end-of-day report to see your progress
                            </p>
                            <button
                                className="btn btn-primary"
                                onClick={handleGenerateReport}
                                disabled={generating}
                            >
                                Generate Report
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Tabs */}
            <div className="tabs" style={{ marginBottom: '24px' }}>
                <button
                    className={`tab ${activeTab === 'daily' ? 'active' : ''}`}
                    onClick={() => setActiveTab('daily')}
                >
                    Daily Reports
                </button>
                <button
                    className={`tab ${activeTab === 'weekly' ? 'active' : ''}`}
                    onClick={() => setActiveTab('weekly')}
                >
                    Weekly Summary
                </button>
                <button
                    className={`tab ${activeTab === 'monthly' ? 'active' : ''}`}
                    onClick={() => setActiveTab('monthly')}
                >
                    Monthly Overview
                </button>
            </div>

            {/* Tab Content */}
            {activeTab === 'daily' && (
                <div className="card">
                    <div className="card-header">
                        <h2 className="card-title">
                            <Calendar size={20} />
                            Recent Daily Reports
                        </h2>
                    </div>
                    <div className="card-body">
                        {reports.daily.length === 0 ? (
                            <div style={{ textAlign: 'center', color: 'var(--text-tertiary)', padding: '40px' }}>
                                No daily reports yet. Generate your first report!
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {reports.daily.map((report, i) => (
                                    <div
                                        key={i}
                                        style={{
                                            padding: '16px',
                                            background: 'var(--bg-tertiary)',
                                            borderRadius: 'var(--radius-md)',
                                            border: '1px solid var(--border-secondary)'
                                        }}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                                            <strong>{format(new Date(report.date), 'EEEE, MMMM d')}</strong>
                                            <span style={{
                                                padding: '4px 12px',
                                                borderRadius: 'var(--radius-full)',
                                                fontSize: '12px',
                                                background: report.completionRate >= 80
                                                    ? 'rgba(34, 197, 94, 0.2)'
                                                    : report.completionRate >= 50
                                                        ? 'rgba(245, 158, 11, 0.2)'
                                                        : 'rgba(239, 68, 68, 0.2)',
                                                color: report.completionRate >= 80
                                                    ? 'var(--color-success)'
                                                    : report.completionRate >= 50
                                                        ? 'var(--color-warning)'
                                                        : 'var(--color-danger)'
                                            }}>
                                                {report.completionRate}% complete
                                            </span>
                                        </div>
                                        <div style={{
                                            display: 'grid',
                                            gridTemplateColumns: 'repeat(4, 1fr)',
                                            gap: '16px',
                                            marginBottom: '12px'
                                        }}>
                                            <div>
                                                <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>Tasks</div>
                                                <div style={{ fontWeight: 600 }}>{report.tasksCompleted}/{report.totalTasks}</div>
                                            </div>
                                            <div>
                                                <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>Hours</div>
                                                <div style={{ fontWeight: 600 }}>{report.hoursWorked}h</div>
                                            </div>
                                            <div>
                                                <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>Discipline</div>
                                                <div style={{ fontWeight: 600 }}>{report.disciplineScore}/10</div>
                                            </div>
                                            <div>
                                                <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>Rate</div>
                                                <div style={{ fontWeight: 600 }}>{report.completionRate}%</div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {activeTab === 'weekly' && (
                <div className="grid-2">
                    <div className="card">
                        <div className="card-header">
                            <h2 className="card-title">
                                <TrendingUp size={20} />
                                This Week's Performance
                            </h2>
                        </div>
                        <div className="card-body">
                            <div style={{
                                textAlign: 'center',
                                padding: '32px',
                                background: 'var(--bg-tertiary)',
                                borderRadius: 'var(--radius-lg)',
                                marginBottom: '24px'
                            }}>
                                <div style={{ fontSize: '64px', fontWeight: 800, marginBottom: '8px' }}>
                                    {avgCompletion}%
                                </div>
                                <div style={{ color: 'var(--text-secondary)' }}>
                                    Average Completion Rate
                                </div>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                {weeklyStats.map((day, i) => (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <span style={{ width: '40px', fontSize: '12px', color: 'var(--text-tertiary)' }}>
                                            {day.label}
                                        </span>
                                        <div style={{ flex: 1 }}>
                                            <div className="progress-bar-container" style={{ height: '8px' }}>
                                                <div
                                                    className="progress-bar"
                                                    style={{ width: `${day.percentage}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                        <span style={{ width: '40px', textAlign: 'right', fontSize: '12px' }}>
                                            {day.percentage}%
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-header">
                            <h2 className="card-title">
                                📈 Weekly Insights
                            </h2>
                        </div>
                        <div className="card-body">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                <div className="ai-insight">
                                    <div className="ai-insight-icon">📊</div>
                                    <div className="ai-insight-content">
                                        <h4>Consistency Check</h4>
                                        <p>
                                            {avgCompletion >= 70
                                                ? 'Great consistency this week! Keep up the momentum.'
                                                : avgCompletion >= 50
                                                    ? 'Moderate consistency. Try to maintain a steady pace.'
                                                    : 'Consistency needs work. Focus on smaller, achievable daily goals.'}
                                        </p>
                                    </div>
                                </div>

                                <div className="ai-insight">
                                    <div className="ai-insight-icon">🎯</div>
                                    <div className="ai-insight-content">
                                        <h4>Total Tasks This Week</h4>
                                        <p>
                                            Completed {weeklyStats.reduce((sum, d) => sum + d.completed, 0)} out of{' '}
                                            {weeklyStats.reduce((sum, d) => sum + d.total, 0)} tasks
                                        </p>
                                    </div>
                                </div>

                                <div className="ai-insight">
                                    <div className="ai-insight-icon">💡</div>
                                    <div className="ai-insight-content">
                                        <h4>Recommendation</h4>
                                        <p>
                                            {avgCompletion >= 70
                                                ? 'Consider increasing task difficulty or adding more challenging goals.'
                                                : 'Break down tasks into smaller chunks and celebrate small wins.'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'monthly' && (
                <div className="card">
                    <div className="card-header">
                        <h2 className="card-title">
                            <Calendar size={20} />
                            Monthly Transformation Summary
                        </h2>
                    </div>
                    <div className="card-body">
                        <div style={{
                            padding: '40px',
                            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%)',
                            borderRadius: 'var(--radius-xl)',
                            textAlign: 'center'
                        }}>
                            <div style={{ fontSize: '64px', marginBottom: '16px' }}>📈</div>
                            <h2 style={{ marginBottom: '16px' }}>{format(new Date(), 'MMMM yyyy')} Progress</h2>
                            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                                Your monthly journey of growth and development
                            </p>

                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(4, 1fr)',
                                gap: '24px',
                                marginTop: '32px'
                            }}>
                                <div>
                                    <div style={{ fontSize: '32px', fontWeight: 700 }}>
                                        {reports.daily.length}
                                    </div>
                                    <div style={{ color: 'var(--text-tertiary)' }}>Reports Generated</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '32px', fontWeight: 700 }}>
                                        {reports.daily.reduce((sum, r) => sum + r.tasksCompleted, 0)}
                                    </div>
                                    <div style={{ color: 'var(--text-tertiary)' }}>Tasks Completed</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '32px', fontWeight: 700 }}>
                                        {Math.round(reports.daily.reduce((sum, r) => sum + r.hoursWorked, 0))}h
                                    </div>
                                    <div style={{ color: 'var(--text-tertiary)' }}>Hours Worked</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '32px', fontWeight: 700 }}>
                                        {reports.daily.length > 0
                                            ? Math.round(reports.daily.reduce((sum, r) => sum + r.disciplineScore, 0) / reports.daily.length)
                                            : 0}/10
                                    </div>
                                    <div style={{ color: 'var(--text-tertiary)' }}>Avg Discipline</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ReportsView;
