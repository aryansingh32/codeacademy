import { useState, useEffect } from 'react';
import {
    Target, Plus, ChevronDown, ChevronRight,
    Trash2, Edit, Check, Calendar
} from 'lucide-react';
import { format } from 'date-fns';

import { getGoals, addGoal, updateGoal, deleteGoal } from '../services/dataService';
import { useConfig } from '../contexts/ConfigContext';

function GoalsView({ refreshData }) {
    const { categories: CATEGORIES = {} } = useConfig();
    const [goals, setGoals] = useState([]);
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingGoal, setEditingGoal] = useState(null);
    const [expandedGoals, setExpandedGoals] = useState({});
    const [filterType, setFilterType] = useState('all');

    useEffect(() => {
        loadGoals();
    }, []);

    const loadGoals = () => {
        setGoals(getGoals());
    };

    const handleAddGoal = (goalData) => {
        addGoal(goalData);
        setShowAddModal(false);
        loadGoals();
        refreshData();
    };

    const handleUpdateGoal = (goalId, updates) => {
        updateGoal(goalId, updates);
        setEditingGoal(null);
        loadGoals();
        refreshData();
    };

    const handleDeleteGoal = (goalId) => {
        if (confirm('Are you sure you want to delete this goal?')) {
            deleteGoal(goalId);
            loadGoals();
            refreshData();
        }
    };

    const toggleExpand = (goalId) => {
        setExpandedGoals(prev => ({
            ...prev,
            [goalId]: !prev[goalId]
        }));
    };

    const filteredGoals = filterType === 'all'
        ? goals
        : goals.filter(g => g.type === filterType);

    const monthlyGoals = filteredGoals.filter(g => g.type === 'monthly');
    const weeklyGoals = filteredGoals.filter(g => g.type === 'weekly');
    const dailyGoals = filteredGoals.filter(g => g.type === 'daily');

    const GoalCard = ({ goal }) => {
        const isExpanded = expandedGoals[goal.id];
        const category = CATEGORIES[goal.category];

        return (
            <div style={{
                background: 'var(--bg-tertiary)',
                borderRadius: 'var(--radius-lg)',
                border: goal.progress >= 100
                    ? '1px solid var(--color-success)'
                    : '1px solid var(--border-secondary)',
                overflow: 'hidden',
                marginBottom: '12px'
            }}>
                <div
                    style={{
                        padding: '16px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px'
                    }}
                    onClick={() => toggleExpand(goal.id)}
                >
                    {isExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}

                    <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                            <span style={{
                                padding: '2px 8px',
                                background: category ? `${category.color}20` : 'var(--bg-primary)',
                                color: category?.color || 'var(--text-secondary)',
                                borderRadius: 'var(--radius-full)',
                                fontSize: '11px',
                                fontWeight: 600,
                                textTransform: 'uppercase'
                            }}>
                                {category?.name || goal.category}
                            </span>
                            <span style={{
                                fontSize: '11px',
                                color: 'var(--text-tertiary)',
                                textTransform: 'capitalize'
                            }}>
                                {goal.type}
                            </span>
                        </div>
                        <h4 style={{ fontWeight: 600 }}>{goal.title}</h4>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                        <div style={{
                            fontSize: '20px',
                            fontWeight: 700,
                            color: goal.progress >= 100 ? 'var(--color-success)' : 'var(--accent-primary)'
                        }}>
                            {goal.progress}%
                        </div>
                        {goal.deadline && (
                            <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
                                Due: {format(new Date(goal.deadline), 'MMM d')}
                            </div>
                        )}
                    </div>
                </div>

                {/* Progress Bar */}
                <div style={{ padding: '0 16px 16px' }}>
                    <div className="progress-bar-container">
                        <div
                            className="progress-bar"
                            style={{
                                width: `${Math.min(100, goal.progress)}%`,
                                background: goal.progress >= 100 ? 'var(--color-success)' : 'var(--accent-gradient)'
                            }}
                        ></div>
                    </div>
                </div>

                {/* Expanded Content */}
                {isExpanded && (
                    <div style={{
                        padding: '16px',
                        borderTop: '1px solid var(--border-secondary)',
                        background: 'var(--bg-secondary)'
                    }}>
                        {goal.description && (
                            <p style={{
                                color: 'var(--text-secondary)',
                                fontSize: '14px',
                                marginBottom: '16px'
                            }}>
                                {goal.description}
                            </p>
                        )}

                        {/* Sub-goals / Milestones */}
                        {goal.milestones && goal.milestones.length > 0 && (
                            <div style={{ marginBottom: '16px' }}>
                                <h5 style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginBottom: '8px' }}>
                                    Milestones
                                </h5>
                                {goal.milestones.map((milestone, index) => (
                                    <div
                                        key={index}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            padding: '8px',
                                            background: 'var(--bg-tertiary)',
                                            borderRadius: 'var(--radius-sm)',
                                            marginBottom: '4px'
                                        }}
                                    >
                                        <div style={{
                                            width: '20px',
                                            height: '20px',
                                            borderRadius: '50%',
                                            border: milestone.completed
                                                ? 'none'
                                                : '2px solid var(--border-primary)',
                                            background: milestone.completed
                                                ? 'var(--color-success)'
                                                : 'transparent',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}>
                                            {milestone.completed && <Check size={12} color="white" />}
                                        </div>
                                        <span style={{
                                            textDecoration: milestone.completed ? 'line-through' : 'none',
                                            color: milestone.completed ? 'var(--text-tertiary)' : 'var(--text-primary)',
                                            fontSize: '14px'
                                        }}>
                                            {milestone.title}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Progress Slider */}
                        <div style={{ marginBottom: '16px' }}>
                            <label style={{
                                display: 'block',
                                fontSize: '12px',
                                color: 'var(--text-tertiary)',
                                marginBottom: '8px'
                            }}>
                                Update Progress
                            </label>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={goal.progress}
                                    onChange={(e) => handleUpdateGoal(goal.id, { progress: parseInt(e.target.value) })}
                                    style={{ flex: 1 }}
                                />
                                <span style={{ fontWeight: 600, minWidth: '45px' }}>{goal.progress}%</span>
                            </div>
                        </div>

                        {/* Actions */}
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                                className="btn btn-secondary btn-sm"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setEditingGoal(goal);
                                }}
                            >
                                <Edit size={14} />
                                Edit
                            </button>
                            <button
                                className="btn btn-ghost btn-sm"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteGoal(goal.id);
                                }}
                                style={{ color: 'var(--color-danger)' }}
                            >
                                <Trash2 size={14} />
                                Delete
                            </button>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    const GoalSection = ({ title, goals, type }) => (
        <div className="card" style={{ marginBottom: '24px' }}>
            <div className="card-header">
                <h2 className="card-title">
                    {type === 'monthly' && '📅'}
                    {type === 'weekly' && '📆'}
                    {type === 'daily' && '📝'}
                    {' '}{title}
                </h2>
                <span style={{
                    background: 'var(--bg-tertiary)',
                    padding: '4px 12px',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '14px'
                }}>
                    {goals.filter(g => g.progress >= 100).length}/{goals.length} completed
                </span>
            </div>
            <div className="card-body">
                {goals.length === 0 ? (
                    <div style={{
                        textAlign: 'center',
                        padding: '24px',
                        color: 'var(--text-tertiary)'
                    }}>
                        No {type} goals set. Add one to get started!
                    </div>
                ) : (
                    goals.map(goal => <GoalCard key={goal.id} goal={goal} />)
                )}
            </div>
        </div>
    );

    return (
        <div className="goals-view">
            {/* Header */}
            <header className="page-header">
                <div>
                    <h1 className="page-title">
                        <Target size={32} style={{ display: 'inline', marginRight: '12px' }} />
                        Goal Hierarchy
                    </h1>
                    <p className="page-subtitle">
                        Break down your big goals into actionable steps
                    </p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
                    <Plus size={18} />
                    Add Goal
                </button>
            </header>

            {/* Filter Tabs */}
            <div className="tabs" style={{ marginBottom: '24px' }}>
                <button
                    className={`tab ${filterType === 'all' ? 'active' : ''}`}
                    onClick={() => setFilterType('all')}
                >
                    All Goals
                </button>
                <button
                    className={`tab ${filterType === 'monthly' ? 'active' : ''}`}
                    onClick={() => setFilterType('monthly')}
                >
                    Monthly
                </button>
                <button
                    className={`tab ${filterType === 'weekly' ? 'active' : ''}`}
                    onClick={() => setFilterType('weekly')}
                >
                    Weekly
                </button>
                <button
                    className={`tab ${filterType === 'daily' ? 'active' : ''}`}
                    onClick={() => setFilterType('daily')}
                >
                    Daily
                </button>
            </div>

            {/* Goals Sections */}
            {(filterType === 'all' || filterType === 'monthly') && (
                <GoalSection title="Monthly Goals" goals={monthlyGoals} type="monthly" />
            )}

            {(filterType === 'all' || filterType === 'weekly') && (
                <GoalSection title="Weekly Goals" goals={weeklyGoals} type="weekly" />
            )}

            {(filterType === 'all' || filterType === 'daily') && (
                <GoalSection title="Daily Goals" goals={dailyGoals} type="daily" />
            )}

            {/* Add Goal Modal */}
            {showAddModal && (
                <GoalModal
                    onClose={() => setShowAddModal(false)}
                    onSave={handleAddGoal}
                    categories={CATEGORIES}
                />
            )}

            {/* Edit Goal Modal */}
            {editingGoal && (
                <GoalModal
                    goal={editingGoal}
                    onClose={() => setEditingGoal(null)}
                    onSave={(data) => handleUpdateGoal(editingGoal.id, data)}
                    categories={CATEGORIES}
                />
            )}
        </div>
    );
}

// Goal Modal Component
function GoalModal({ goal, onClose, onSave, categories: CATEGORIES = {} }) {
    const [formData, setFormData] = useState({
        title: goal?.title || '',
        description: goal?.description || '',
        type: goal?.type || 'weekly',
        category: goal?.category || 'dsa',
        deadline: goal?.deadline || '',
        progress: goal?.progress || 0
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.title.trim()) return;
        onSave(formData);
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3 className="modal-title">
                        {goal ? 'Edit Goal' : 'Add New Goal'}
                    </h3>
                    <button className="modal-close" onClick={onClose}>×</button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        <div className="form-group">
                            <label className="form-label">Goal Title *</label>
                            <input
                                type="text"
                                className="form-input"
                                placeholder="e.g., Solve 50 DSA problems"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                autoFocus
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Description</label>
                            <textarea
                                className="form-input form-textarea"
                                placeholder="Add details about this goal..."
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            <div className="form-group">
                                <label className="form-label">Goal Type</label>
                                <select
                                    className="form-input form-select"
                                    value={formData.type}
                                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                >
                                    <option value="monthly">Monthly</option>
                                    <option value="weekly">Weekly</option>
                                    <option value="daily">Daily</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Category</label>
                                <select
                                    className="form-input form-select"
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                >
                                    {Object.entries(CATEGORIES).map(([key, cat]) => (
                                        <option key={key} value={key}>{cat.icon} {cat.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Deadline</label>
                            <input
                                type="date"
                                className="form-input"
                                value={formData.deadline}
                                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                            />
                        </div>

                        {goal && (
                            <div className="form-group">
                                <label className="form-label">Progress: {formData.progress}%</label>
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={formData.progress}
                                    onChange={(e) => setFormData({ ...formData, progress: parseInt(e.target.value) })}
                                    style={{ width: '100%' }}
                                />
                            </div>
                        )}
                    </div>
                    <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary">
                            {goal ? 'Save Changes' : 'Add Goal'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default GoalsView;
