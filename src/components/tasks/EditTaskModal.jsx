import { useState } from 'react';
import { format } from 'date-fns';

import { updateTask } from '../../services/dataService';
import { useConfig } from '../../contexts/ConfigContext';

function EditTaskModal({ task, onClose, onSave }) {
    const { categories: CATEGORIES = {} } = useConfig();
    const [formData, setFormData] = useState({
        title: task.title || '',
        description: task.description || '',
        category: task.category || 'dsa',
        priority: task.priority || 'medium',
        dueDate: task.dueDate || format(new Date(), 'yyyy-MM-dd'),
        scheduledTime: task.scheduledTime || '',
        estimatedTime: task.estimatedTime || 30
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.title.trim()) return;

        updateTask(task.id, formData);
        onSave?.();
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3 className="modal-title">Edit Task</h3>
                    <button className="modal-close" onClick={onClose}>×</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        <div className="form-group">
                            <label className="form-label">Task Title *</label>
                            <input
                                type="text"
                                className="form-input"
                                placeholder="What needs to be done?"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                autoFocus
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Description</label>
                            <textarea
                                className="form-input form-textarea"
                                placeholder="Add details..."
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            <div className="form-group">
                                <label className="form-label">Category</label>
                                <select
                                    className="form-input form-select"
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                >
                                    {Object.entries(CATEGORIES).map(([key, cat]) => (
                                        <option key={key} value={key}>
                                            {cat.icon} {cat.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Priority</label>
                                <select
                                    className="form-input form-select"
                                    value={formData.priority}
                                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                                >
                                    <option value="high">🔴 High</option>
                                    <option value="medium">🟡 Medium</option>
                                    <option value="low">🟢 Low</option>
                                </select>
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            <div className="form-group">
                                <label className="form-label">Due Date</label>
                                <input
                                    type="date"
                                    className="form-input"
                                    value={formData.dueDate}
                                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Scheduled Time</label>
                                <input
                                    type="time"
                                    className="form-input"
                                    value={formData.scheduledTime}
                                    onChange={(e) => setFormData({ ...formData, scheduledTime: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Estimated Time (minutes)</label>
                            <input
                                type="number"
                                className="form-input"
                                min="5"
                                max="480"
                                step="5"
                                value={formData.estimatedTime}
                                onChange={(e) => setFormData({ ...formData, estimatedTime: parseInt(e.target.value) })}
                            />
                        </div>

                        {/* Status indicator */}
                        <div style={{
                            padding: '12px',
                            background: task.completed ? 'rgba(34, 197, 94, 0.1)' : 'var(--bg-tertiary)',
                            borderRadius: 'var(--radius-md)',
                            marginTop: '8px'
                        }}>
                            <span style={{
                                color: task.completed ? 'var(--color-success)' : 'var(--text-secondary)',
                                fontSize: '14px'
                            }}>
                                Status: {task.completed ? '✓ Completed' : '⏳ Pending'}
                            </span>
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary">
                            Save Changes
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default EditTaskModal;
