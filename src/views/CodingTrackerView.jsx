import { useState, useEffect } from 'react';
import {
    Zap, Plus, Smartphone, Server, GitCommit,
    Bug, Milestone, TrendingUp
} from 'lucide-react';
import { Line } from 'react-chartjs-2';

import { getCodingProgress, updateCodingProgress } from '../services/dataService';

function CodingTrackerView({ refreshData }) {
    const [progress, setProgress] = useState(null);
    const [activeTab, setActiveTab] = useState('flutter');
    const [showAddModal, setShowAddModal] = useState(false);
    const [modalType, setModalType] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = () => {
        setProgress(getCodingProgress());
    };

    const handleUpdate = (updates) => {
        updateCodingProgress(updates);
        loadData();
        refreshData();
    };

    const handleAddMilestone = (type, milestone) => {
        const current = progress[type];
        const milestones = [...(current.milestones || []), {
            ...milestone,
            id: Date.now(),
            createdAt: new Date().toISOString()
        }];
        handleUpdate({ [type]: { ...current, milestones } });
    };

    const stats = {
        flutter: [
            { label: 'Screens', value: progress?.flutter?.screens || 0, icon: Smartphone },
            { label: 'Widgets', value: progress?.flutter?.widgets || 0, icon: Zap },
            { label: 'Features', value: progress?.flutter?.features?.length || 0, icon: Milestone }
        ],
        springboot: [
            { label: 'APIs', value: progress?.springboot?.apis || 0, icon: Server },
            { label: 'Services', value: progress?.springboot?.services || 0, icon: GitCommit },
            { label: 'Endpoints', value: progress?.springboot?.endpoints?.length || 0, icon: Zap }
        ]
    };

    return (
        <div className="coding-tracker-view">
            {/* Header */}
            <header className="page-header">
                <div>
                    <h1 className="page-title">
                        <Zap size={32} style={{ display: 'inline', marginRight: '12px' }} />
                        Coding Tracker
                    </h1>
                    <p className="page-subtitle">
                        Track your Flutter and Spring Boot development progress
                    </p>
                </div>
            </header>

            {/* Tabs */}
            <div className="tabs" style={{ marginBottom: '24px' }}>
                <button
                    className={`tab ${activeTab === 'flutter' ? 'active' : ''}`}
                    onClick={() => setActiveTab('flutter')}
                >
                    📱 Flutter
                </button>
                <button
                    className={`tab ${activeTab === 'springboot' ? 'active' : ''}`}
                    onClick={() => setActiveTab('springboot')}
                >
                    ☕ Spring Boot
                </button>
                <button
                    className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
                    onClick={() => setActiveTab('overview')}
                >
                    📊 Overview
                </button>
            </div>

            {/* Stats Grid */}
            {activeTab !== 'overview' && (
                <div className="stats-grid" style={{ marginBottom: '24px' }}>
                    {stats[activeTab]?.map((stat, index) => (
                        <div key={index} className="stat-card">
                            <div className="stat-card-header">
                                <div className="stat-card-icon" style={{
                                    background: activeTab === 'flutter'
                                        ? 'rgba(59, 130, 246, 0.2)'
                                        : 'rgba(34, 197, 94, 0.2)',
                                    color: activeTab === 'flutter' ? '#3b82f6' : '#22c55e'
                                }}>
                                    <stat.icon size={20} />
                                </div>
                            </div>
                            <div className="stat-card-value">{stat.value}</div>
                            <div className="stat-card-label">{stat.label}</div>
                        </div>
                    ))}
                    <div className="stat-card">
                        <div className="stat-card-header">
                            <div className="stat-card-icon warning">
                                <Bug size={20} />
                            </div>
                        </div>
                        <div className="stat-card-value">{progress?.bugsFixed || 0}</div>
                        <div className="stat-card-label">Bugs Fixed</div>
                    </div>
                </div>
            )}

            {/* Main Content based on Tab */}
            {activeTab === 'flutter' && (
                <FlutterTracker
                    progress={progress?.flutter}
                    onUpdate={(updates) => handleUpdate({ flutter: { ...progress?.flutter, ...updates } })}
                    onAddMilestone={(m) => handleAddMilestone('flutter', m)}
                />
            )}

            {activeTab === 'springboot' && (
                <SpringBootTracker
                    progress={progress?.springboot}
                    onUpdate={(updates) => handleUpdate({ springboot: { ...progress?.springboot, ...updates } })}
                    onAddMilestone={(m) => handleAddMilestone('springboot', m)}
                />
            )}

            {activeTab === 'overview' && (
                <OverviewTab progress={progress} />
            )}
        </div>
    );
}

// Flutter Tracker Component
function FlutterTracker({ progress, onUpdate, onAddMilestone }) {
    const [showAdd, setShowAdd] = useState(false);
    const [addType, setAddType] = useState('');

    const handleQuickAdd = (type, amount = 1) => {
        const current = progress?.[type] || 0;
        onUpdate({ [type]: current + amount });
    };

    return (
        <div className="grid-2">
            <div>
                {/* Quick Actions */}
                <div className="card">
                    <div className="card-header">
                        <h2 className="card-title">📱 Quick Log</h2>
                    </div>
                    <div className="card-body">
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span>Screens Built</span>
                                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                    <span style={{ fontWeight: 700, fontSize: '20px' }}>{progress?.screens || 0}</span>
                                    <button className="btn btn-primary btn-sm" onClick={() => handleQuickAdd('screens')}>
                                        +1
                                    </button>
                                </div>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span>Widgets Created</span>
                                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                    <span style={{ fontWeight: 700, fontSize: '20px' }}>{progress?.widgets || 0}</span>
                                    <button className="btn btn-primary btn-sm" onClick={() => handleQuickAdd('widgets')}>
                                        +1
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Milestones */}
                <div className="card" style={{ marginTop: '20px' }}>
                    <div className="card-header">
                        <h2 className="card-title">🎯 Milestones</h2>
                        <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => {
                                setAddType('milestone');
                                setShowAdd(true);
                            }}
                        >
                            <Plus size={14} />
                            Add
                        </button>
                    </div>
                    <div className="card-body">
                        {(!progress?.milestones || progress.milestones.length === 0) ? (
                            <div style={{ textAlign: 'center', color: 'var(--text-tertiary)', padding: '20px' }}>
                                No milestones yet. Add your first project milestone!
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                {progress.milestones.map((milestone, i) => (
                                    <div
                                        key={i}
                                        style={{
                                            padding: '12px',
                                            background: 'var(--bg-tertiary)',
                                            borderRadius: 'var(--radius-md)',
                                            borderLeft: `3px solid var(--color-flutter)`
                                        }}
                                    >
                                        <div style={{ fontWeight: 500 }}>{milestone.title}</div>
                                        {milestone.description && (
                                            <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '4px' }}>
                                                {milestone.description}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div>
                {/* Features */}
                <div className="card">
                    <div className="card-header">
                        <h2 className="card-title">✨ Features Built</h2>
                        <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => {
                                setAddType('feature');
                                setShowAdd(true);
                            }}
                        >
                            <Plus size={14} />
                            Add
                        </button>
                    </div>
                    <div className="card-body">
                        {(!progress?.features || progress.features.length === 0) ? (
                            <div style={{ textAlign: 'center', color: 'var(--text-tertiary)', padding: '20px' }}>
                                No features logged yet.
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                {progress.features.map((feature, i) => (
                                    <span
                                        key={i}
                                        style={{
                                            padding: '6px 12px',
                                            background: 'rgba(59, 130, 246, 0.15)',
                                            color: 'var(--color-flutter)',
                                            borderRadius: 'var(--radius-full)',
                                            fontSize: '13px'
                                        }}
                                    >
                                        {feature}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Tips */}
                <div className="card" style={{ marginTop: '20px' }}>
                    <div className="card-header">
                        <h2 className="card-title">💡 Flutter Tips</h2>
                    </div>
                    <div className="card-body">
                        <div className="ai-insight">
                            <div className="ai-insight-icon">📱</div>
                            <div className="ai-insight-content">
                                <h4>Build Reusable Widgets</h4>
                                <p>Focus on creating modular, reusable widgets. Each widget should do one thing well.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Add Modal */}
            {showAdd && (
                <AddItemModal
                    type={addType}
                    platform="flutter"
                    onClose={() => setShowAdd(false)}
                    onAdd={(item) => {
                        if (addType === 'milestone') {
                            onAddMilestone(item);
                        } else if (addType === 'feature') {
                            const features = [...(progress?.features || []), item.title];
                            onUpdate({ features });
                        }
                        setShowAdd(false);
                    }}
                />
            )}
        </div>
    );
}

// Spring Boot Tracker Component
function SpringBootTracker({ progress, onUpdate, onAddMilestone }) {
    const [showAdd, setShowAdd] = useState(false);
    const [addType, setAddType] = useState('');

    const handleQuickAdd = (type, amount = 1) => {
        const current = progress?.[type] || 0;
        onUpdate({ [type]: current + amount });
    };

    return (
        <div className="grid-2">
            <div>
                {/* Quick Actions */}
                <div className="card">
                    <div className="card-header">
                        <h2 className="card-title">☕ Quick Log</h2>
                    </div>
                    <div className="card-body">
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span>APIs Created</span>
                                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                    <span style={{ fontWeight: 700, fontSize: '20px' }}>{progress?.apis || 0}</span>
                                    <button className="btn btn-primary btn-sm" onClick={() => handleQuickAdd('apis')}>
                                        +1
                                    </button>
                                </div>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span>Services Built</span>
                                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                    <span style={{ fontWeight: 700, fontSize: '20px' }}>{progress?.services || 0}</span>
                                    <button className="btn btn-primary btn-sm" onClick={() => handleQuickAdd('services')}>
                                        +1
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Endpoints */}
                <div className="card" style={{ marginTop: '20px' }}>
                    <div className="card-header">
                        <h2 className="card-title">🔌 API Endpoints</h2>
                        <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => {
                                setAddType('endpoint');
                                setShowAdd(true);
                            }}
                        >
                            <Plus size={14} />
                            Add
                        </button>
                    </div>
                    <div className="card-body">
                        {(!progress?.endpoints || progress.endpoints.length === 0) ? (
                            <div style={{ textAlign: 'center', color: 'var(--text-tertiary)', padding: '20px' }}>
                                No endpoints logged yet.
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                {progress.endpoints.map((endpoint, i) => (
                                    <div
                                        key={i}
                                        style={{
                                            padding: '10px 12px',
                                            background: 'var(--bg-tertiary)',
                                            borderRadius: 'var(--radius-md)',
                                            fontFamily: 'monospace',
                                            fontSize: '13px',
                                            display: 'flex',
                                            gap: '8px',
                                            alignItems: 'center'
                                        }}
                                    >
                                        <span style={{
                                            padding: '2px 6px',
                                            borderRadius: 'var(--radius-sm)',
                                            fontSize: '10px',
                                            fontWeight: 600,
                                            background: endpoint.method === 'GET' ? 'rgba(34, 197, 94, 0.2)' :
                                                endpoint.method === 'POST' ? 'rgba(59, 130, 246, 0.2)' :
                                                    endpoint.method === 'PUT' ? 'rgba(245, 158, 11, 0.2)' :
                                                        'rgba(239, 68, 68, 0.2)',
                                            color: endpoint.method === 'GET' ? '#22c55e' :
                                                endpoint.method === 'POST' ? '#3b82f6' :
                                                    endpoint.method === 'PUT' ? '#f59e0b' : '#ef4444'
                                        }}>
                                            {endpoint.method}
                                        </span>
                                        {endpoint.path}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div>
                {/* Milestones */}
                <div className="card">
                    <div className="card-header">
                        <h2 className="card-title">🎯 Milestones</h2>
                        <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => {
                                setAddType('milestone');
                                setShowAdd(true);
                            }}
                        >
                            <Plus size={14} />
                            Add
                        </button>
                    </div>
                    <div className="card-body">
                        {(!progress?.milestones || progress.milestones.length === 0) ? (
                            <div style={{ textAlign: 'center', color: 'var(--text-tertiary)', padding: '20px' }}>
                                No milestones yet.
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                {progress.milestones.map((milestone, i) => (
                                    <div
                                        key={i}
                                        style={{
                                            padding: '12px',
                                            background: 'var(--bg-tertiary)',
                                            borderRadius: 'var(--radius-md)',
                                            borderLeft: `3px solid var(--color-springboot)`
                                        }}
                                    >
                                        <div style={{ fontWeight: 500 }}>{milestone.title}</div>
                                        {milestone.description && (
                                            <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '4px' }}>
                                                {milestone.description}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Tips */}
                <div className="card" style={{ marginTop: '20px' }}>
                    <div className="card-header">
                        <h2 className="card-title">💡 Spring Boot Tips</h2>
                    </div>
                    <div className="card-body">
                        <div className="ai-insight">
                            <div className="ai-insight-icon">☕</div>
                            <div className="ai-insight-content">
                                <h4>Follow REST Best Practices</h4>
                                <p>Use proper HTTP methods, status codes, and versioning for your APIs.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Add Modal */}
            {showAdd && (
                <AddItemModal
                    type={addType}
                    platform="springboot"
                    onClose={() => setShowAdd(false)}
                    onAdd={(item) => {
                        if (addType === 'milestone') {
                            onAddMilestone(item);
                        } else if (addType === 'endpoint') {
                            const endpoints = [...(progress?.endpoints || []), item];
                            onUpdate({ endpoints });
                        }
                        setShowAdd(false);
                    }}
                />
            )}
        </div>
    );
}

// Overview Tab
function OverviewTab({ progress }) {
    return (
        <div className="grid-2">
            <div className="card">
                <div className="card-header">
                    <h2 className="card-title">📱 Flutter Progress</h2>
                </div>
                <div className="card-body">
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <div style={{ textAlign: 'center', padding: '20px', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-lg)' }}>
                            <div style={{ fontSize: '32px', fontWeight: 700, color: 'var(--color-flutter)' }}>
                                {progress?.flutter?.screens || 0}
                            </div>
                            <div style={{ color: 'var(--text-tertiary)', fontSize: '14px' }}>Screens</div>
                        </div>
                        <div style={{ textAlign: 'center', padding: '20px', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-lg)' }}>
                            <div style={{ fontSize: '32px', fontWeight: 700, color: 'var(--color-flutter)' }}>
                                {progress?.flutter?.widgets || 0}
                            </div>
                            <div style={{ color: 'var(--text-tertiary)', fontSize: '14px' }}>Widgets</div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card">
                <div className="card-header">
                    <h2 className="card-title">☕ Spring Boot Progress</h2>
                </div>
                <div className="card-body">
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <div style={{ textAlign: 'center', padding: '20px', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-lg)' }}>
                            <div style={{ fontSize: '32px', fontWeight: 700, color: 'var(--color-springboot)' }}>
                                {progress?.springboot?.apis || 0}
                            </div>
                            <div style={{ color: 'var(--text-tertiary)', fontSize: '14px' }}>APIs</div>
                        </div>
                        <div style={{ textAlign: 'center', padding: '20px', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-lg)' }}>
                            <div style={{ fontSize: '32px', fontWeight: 700, color: 'var(--color-springboot)' }}>
                                {progress?.springboot?.services || 0}
                            </div>
                            <div style={{ color: 'var(--text-tertiary)', fontSize: '14px' }}>Services</div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card" style={{ gridColumn: '1 / -1' }}>
                <div className="card-header">
                    <h2 className="card-title">🐛 Overall Stats</h2>
                </div>
                <div className="card-body">
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', textAlign: 'center' }}>
                        <div>
                            <div style={{ fontSize: '48px', fontWeight: 700 }}>{progress?.commits || 0}</div>
                            <div style={{ color: 'var(--text-tertiary)' }}>Total Commits</div>
                        </div>
                        <div>
                            <div style={{ fontSize: '48px', fontWeight: 700 }}>{progress?.bugsFixed || 0}</div>
                            <div style={{ color: 'var(--text-tertiary)' }}>Bugs Fixed</div>
                        </div>
                        <div>
                            <div style={{ fontSize: '48px', fontWeight: 700 }}>
                                {(progress?.flutter?.milestones?.length || 0) + (progress?.springboot?.milestones?.length || 0)}
                            </div>
                            <div style={{ color: 'var(--text-tertiary)' }}>Milestones Reached</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Add Item Modal
function AddItemModal({ type, platform, onClose, onAdd }) {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        method: 'GET',
        path: ''
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (type === 'endpoint') {
            onAdd({ method: formData.method, path: formData.path });
        } else {
            onAdd(formData);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3 className="modal-title">
                        Add {type === 'milestone' ? 'Milestone' : type === 'feature' ? 'Feature' : 'Endpoint'}
                    </h3>
                    <button className="modal-close" onClick={onClose}>×</button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        {type === 'endpoint' ? (
                            <>
                                <div className="form-group">
                                    <label className="form-label">Method</label>
                                    <select
                                        className="form-input form-select"
                                        value={formData.method}
                                        onChange={(e) => setFormData({ ...formData, method: e.target.value })}
                                    >
                                        <option value="GET">GET</option>
                                        <option value="POST">POST</option>
                                        <option value="PUT">PUT</option>
                                        <option value="DELETE">DELETE</option>
                                        <option value="PATCH">PATCH</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Path</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder="/api/v1/users"
                                        value={formData.path}
                                        onChange={(e) => setFormData({ ...formData, path: e.target.value })}
                                    />
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="form-group">
                                    <label className="form-label">Title</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder={type === 'milestone' ? 'e.g., User Authentication Complete' : 'e.g., Login Screen'}
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    />
                                </div>
                                {type === 'milestone' && (
                                    <div className="form-group">
                                        <label className="form-label">Description (optional)</label>
                                        <textarea
                                            className="form-input form-textarea"
                                            placeholder="Details about this milestone..."
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        />
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                    <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary">
                            Add
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default CodingTrackerView;
