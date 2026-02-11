
import { useState, useEffect } from 'react';
import {
    CheckCircle2, Plus, Calendar, Clock, Trash2, Edit
} from 'lucide-react';
import { ShimmerList } from '../components/Shimmer';
import { format } from 'date-fns';

import TaskItem from '../components/tasks/TaskItem';
import AddTaskModal from '../components/tasks/AddTaskModal';
// import EditTaskModal from '../components/tasks/EditTaskModal'; // Assuming we might need this later

import { useAuth } from '../contexts/AuthContext';
import { generateDailyTasks, updateDailyTasks } from '../services/taskEngine';

function TasksView() {
    const { user } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddTask, setShowAddTask] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [activeFilter, setActiveFilter] = useState('all');

    useEffect(() => {
        if (user) {
            loadTasks();
        }
    }, [user]);

    const loadTasks = async () => {
        // Check cache first
        const cached = sessionStorage.getItem('tasks_cache');
        if (cached) {
            const { updatedTasks, timestamp } = JSON.parse(cached);
            if (Date.now() - timestamp < 5 * 60 * 1000) { // 5 min cache
                setTasks(updatedTasks || []);
                setLoading(false);
                return;
            }
        }

        setLoading(true);
        const dailyTasks = await generateDailyTasks(user.id);
        setTasks(dailyTasks || []);

        // Set Cache
        sessionStorage.setItem('tasks_cache', JSON.stringify({
            updatedTasks: dailyTasks,
            timestamp: Date.now()
        }));

        setLoading(false);
    };

    const handleTaskComplete = async (index) => {
        const updated = [...tasks];
        updated[index].completed = !updated[index].completed;
        setTasks(updated);
        await updateDailyTasks(user.id, updated);

        // Update Cache
        sessionStorage.setItem('tasks_cache', JSON.stringify({
            updatedTasks: updated,
            timestamp: Date.now()
        }));
    };

    const handleTaskAdd = async (newTask) => {
        try {
            const updated = [...tasks, { ...newTask, completed: false, xp: 10, type: 'custom' }];
            setTasks(updated);
            await updateDailyTasks(user.id, updated);

            // Update Cache
            sessionStorage.setItem('tasks_cache', JSON.stringify({
                updatedTasks: updated,
                timestamp: Date.now()
            }));

            setShowAddTask(false);
        } catch (error) {
            console.error('Failed to add task:', error);
            // Optionally revert optimistic update here
            setShowAddTask(false); // Close modal anyway
        }
    };

    const handleDelete = async (index) => {
        if (window.confirm('Delete this task?')) {
            const updated = tasks.filter((_, i) => i !== index);
            setTasks(updated);
            await updateDailyTasks(user.id, updated);
        }
    };

    const getFilteredTasks = () => {
        if (activeFilter === 'pending') return tasks.filter(t => !t.completed);
        if (activeFilter === 'completed') return tasks.filter(t => t.completed);
        return tasks;
    };

    const filteredTasks = getFilteredTasks();
    const completedCount = tasks.filter(t => t.completed).length;

    if (loading) return <ShimmerList count={3} type="row" style={{ padding: '20px' }} />;

    return (
        <div className="tasks-view">
            <header className="page-header">
                <div>
                    <h1 className="page-title">
                        <CheckCircle2 size={32} style={{ display: 'inline', marginRight: '12px' }} />
                        Daily Planner
                    </h1>
                    <p className="page-subtitle">
                        {format(new Date(), 'EEEE, MMMM d')} · {completedCount}/{tasks.length} Completed
                    </p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowAddTask(true)}>
                    <Plus size={18} />
                    Add Task
                </button>
            </header>

            {/* Filter Tabs */}
            <div className="card" style={{ marginBottom: '20px' }}>
                <div className="card-body" style={{ padding: '12px' }}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                        {['all', 'pending', 'completed'].map(filter => (
                            <button
                                key={filter}
                                className={`btn btn-sm ${activeFilter === filter ? 'btn-primary' : 'btn-ghost'}`}
                                onClick={() => setActiveFilter(filter)}
                                style={{ textTransform: 'capitalize' }}
                            >
                                {filter}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Tasks List */}
            <div className="card">
                <div className="card-body">
                    {filteredTasks.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-state-icon">📝</div>
                            <h3 className="empty-state-title">No tasks found</h3>
                            <button className="btn btn-primary" style={{ marginTop: '12px' }} onClick={() => setShowAddTask(true)}>Create One</button>
                        </div>
                    ) : (
                        <div className="task-list">
                            {filteredTasks.map((task, index) => (
                                <div key={index} className={`task-item ${task.completed ? 'completed' : ''}`}>
                                    <div
                                        className={`checkbox ${task.completed ? 'checked' : ''}`}
                                        onClick={() => handleTaskComplete(index)}
                                    >
                                        {task.completed && <CheckCircle2 size={14} />}
                                    </div>
                                    <div className="task-content">
                                        <span className="task-title">{task.title}</span>
                                        <div className="task-meta">
                                            {task.type && <span className="task-tag">{task.type}</span>}
                                            {task.xp && <span className="task-xp">+{task.xp} XP</span>}
                                        </div>
                                    </div>
                                    <button
                                        className="btn-icon delete-btn"
                                        onClick={() => handleDelete(index)}
                                        style={{ marginLeft: 'auto', color: 'var(--text-tertiary)' }}
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {showAddTask && (
                <AddTaskModal
                    onClose={() => setShowAddTask(false)}
                    onAdd={handleTaskAdd}
                />
            )}
        </div>
    );
}

export default TasksView;
