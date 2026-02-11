import { Brain, RefreshCw } from 'lucide-react';

function AIInsight({ content, loading = false, onRefresh }) {
    return (
        <div className="card ai-insight-card">
            <div className="card-header">
                <h2 className="card-title">
                    <Brain size={20} />
                    AI Daily Briefing
                </h2>
                {onRefresh && (
                    <button
                        className="btn btn-ghost btn-sm"
                        onClick={onRefresh}
                        disabled={loading}
                    >
                        <RefreshCw size={14} className={loading ? 'spin' : ''} />
                    </button>
                )}
            </div>
            <div className="card-body">
                {loading ? (
                    <div className="loading">
                        <div className="spinner"></div>
                        <span>Generating insights...</span>
                    </div>
                ) : (
                    <div className="ai-insight">
                        <div className="ai-insight-icon">🤖</div>
                        <div className="ai-insight-content">
                            <p style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>
                                {content || 'Ready to help you achieve your goals today!'}
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default AIInsight;
