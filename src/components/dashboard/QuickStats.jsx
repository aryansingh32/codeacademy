import { CheckCircle2, Flame, Target, Zap } from 'lucide-react';

function QuickStats({ tasks = [], completedTasks = [], streaks, profile, disciplineScore }) {
    const completionRate = tasks.length > 0
        ? Math.round((completedTasks.length / tasks.length) * 100)
        : 0;

    return (
        <div className="stats-grid">
            <div className="stat-card">
                <div className="stat-card-header">
                    <div className="stat-card-icon success">
                        <CheckCircle2 size={20} />
                    </div>
                </div>
                <div className="stat-card-value">{completedTasks.length}/{tasks.length}</div>
                <div className="stat-card-label">Tasks Completed</div>
            </div>

            <div className="stat-card">
                <div className="stat-card-header">
                    <div className="stat-card-icon warning">
                        <Flame size={20} />
                    </div>
                </div>
                <div className="stat-card-value">{streaks?.current || 0}</div>
                <div className="stat-card-label">Day Streak</div>
            </div>

            <div className="stat-card">
                <div className="stat-card-header">
                    <div className="stat-card-icon primary">
                        <Target size={20} />
                    </div>
                </div>
                <div className="stat-card-value">{completionRate}%</div>
                <div className="stat-card-label">Completion Rate</div>
            </div>

            <div className="stat-card">
                <div className="stat-card-header">
                    <div className="stat-card-icon info">
                        <Zap size={20} />
                    </div>
                </div>
                <div className="stat-card-value">{profile?.xp || 0}</div>
                <div className="stat-card-label">Total XP</div>
            </div>
        </div>
    );
}

export default QuickStats;
