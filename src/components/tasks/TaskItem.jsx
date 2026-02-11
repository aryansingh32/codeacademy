import { useState } from 'react';
import { Check, Clock, Edit, Trash2, Star, ChevronDown, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';

import { completeTask, updateTask } from '../../services/dataService';
import { CATEGORIES } from '../../utils/constants';

function TaskItem({ task, onComplete, onUpdate, onEdit, onDelete, showActions = false }) {
    const [expanded, setExpanded] = useState(false);

    const handleComplete = () => {
        completeTask(task.id);
        onComplete?.();
    };

    const category = CATEGORIES[task.category];

    const priorityColors = {
        high: '#ef4444',
        medium: '#f59e0b',
        low: '#22c55e'
    };

    const isOverdue = !task.completed && new Date(task.dueDate) < new Date(format(new Date(), 'yyyy-MM-dd'));

    return (
        <div
            className={`task-item ${task.completed ? 'completed' : ''} ${isOverdue ? 'overdue' : ''}`}
            style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px',
                padding: '16px',
                background: task.completed
                    ? 'rgba(34, 197, 94, 0.05)'
                    : isOverdue
                        ? 'rgba(239, 68, 68, 0.05)'
                        : 'var(--bg-tertiary)',
                borderRadius: 'var(--radius-md)',
                marginBottom: '8px',
                border: isOverdue
                    ? '1px solid rgba(239, 68, 68, 0.3)'
                    : '1px solid var(--border-secondary)',
                transition: 'all 0.2s ease'
            }}
        >
            {/* Checkbox */}
            <button
                onClick={handleComplete}
                disabled={task.completed}
                style={{
                    width: '22px',
                    height: '22px',
                    borderRadius: '50%',
                    border: task.completed
                        ? 'none'
                        : `2px solid ${priorityColors[task.priority] || 'var(--border-primary)'}`,
                    background: task.completed
                        ? 'var(--color-success)'
                        : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: task.completed ? 'default' : 'pointer',
                    flexShrink: 0,
                    marginTop: '2px',
                    transition: 'all 0.2s ease'
                }}
            >
                {task.completed && <Check size={14} color="white" />}
            </button>

            {/* Content */}
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span
                        style={{
                            fontWeight: 500,
                            textDecoration: task.completed ? 'line-through' : 'none',
                            color: task.completed ? 'var(--text-tertiary)' : 'var(--text-primary)'
                        }}
                    >
                        {task.title}
                    </span>
                    {task.priority === 'high' && (
                        <Star size={14} style={{ color: '#ef4444', fill: '#ef4444' }} />
                    )}
                </div>

                {/* Meta info */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    {category && (
                        <span style={{
                            fontSize: '11px',
                            padding: '2px 8px',
                            borderRadius: 'var(--radius-full)',
                            background: `${category.color}15`,
                            color: category.color
                        }}>
                            {category.icon} {category.name}
                        </span>
                    )}

                    {task.scheduledTime && (
                        <span style={{
                            fontSize: '11px',
                            color: 'var(--text-tertiary)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px'
                        }}>
                            <Clock size={11} />
                            {task.scheduledTime}
                        </span>
                    )}

                    {task.estimatedTime && (
                        <span style={{
                            fontSize: '11px',
                            color: 'var(--text-tertiary)'
                        }}>
                            Est: {task.estimatedTime}min
                        </span>
                    )}

                    {isOverdue && (
                        <span style={{
                            fontSize: '11px',
                            color: 'var(--color-danger)'
                        }}>
                            Overdue
                        </span>
                    )}
                </div>

                {/* Description (expandable) */}
                {task.description && expanded && (
                    <p style={{
                        marginTop: '8px',
                        fontSize: '13px',
                        color: 'var(--text-secondary)',
                        lineHeight: 1.5
                    }}>
                        {task.description}
                    </p>
                )}
            </div>

            {/* XP Reward */}
            <div style={{
                fontSize: '12px',
                color: task.completed ? 'var(--color-success)' : 'var(--text-tertiary)',
                fontWeight: 600,
                marginRight: '8px'
            }}>
                +{task.xp || (task.priority === 'high' ? 15 : task.priority === 'low' ? 5 : 10)} XP
            </div>

            {/* Actions */}
            {showActions && (
                <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                    {task.description && (
                        <button
                            onClick={() => setExpanded(!expanded)}
                            style={{
                                padding: '6px',
                                background: 'transparent',
                                border: 'none',
                                color: 'var(--text-tertiary)',
                                cursor: 'pointer',
                                borderRadius: 'var(--radius-sm)'
                            }}
                        >
                            {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                        </button>
                    )}
                    <button
                        onClick={onEdit}
                        style={{
                            padding: '6px',
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--text-tertiary)',
                            cursor: 'pointer',
                            borderRadius: 'var(--radius-sm)'
                        }}
                    >
                        <Edit size={16} />
                    </button>
                    <button
                        onClick={onDelete}
                        style={{
                            padding: '6px',
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--color-danger)',
                            cursor: 'pointer',
                            borderRadius: 'var(--radius-sm)'
                        }}
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            )}
        </div>
    );
}

export default TaskItem;
