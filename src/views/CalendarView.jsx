import { useState, useEffect, useMemo } from 'react';
import {
    Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus, Clock,
    Target, CheckCircle2, Flame, TrendingUp, X, Edit2, Trash2,
    BarChart3, Sun, Moon, LayoutList, Grip, CalendarDays, Maximize2, Repeat
} from 'lucide-react';
import {
    format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays,
    addMonths, subMonths, isSameMonth, isSameDay, isToday,
    addWeeks, subWeeks, addHours, eachDayOfInterval, getHours, setHours, setMinutes
} from 'date-fns';

import {
    getCalendarEvents, addCalendarEvent, updateCalendarEvent, deleteCalendarEvent,
    getEventsByMonth, getTasks, getStreaks, getProductivityStats,
    addDsaProblem
} from '../services/dataService';
import { CATEGORIES } from '../utils/constants';

function CalendarView({ refreshData }) {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [events, setEvents] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [streaks, setStreaks] = useState(null);
    const [viewType, setViewType] = useState('month'); // 'month', 'week', 'day'

    // Modals
    const [showAddEvent, setShowAddEvent] = useState(false);
    const [showBulkAdd, setShowBulkAdd] = useState(false);
    const [editingEvent, setEditingEvent] = useState(null);

    useEffect(() => {
        loadData();
    }, [currentDate, viewType]);

    const loadData = () => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        // Get all events for safety/simplification, or optimized by range
        // For now getting by month + neighbor logic is sufficient, but 
        // to be safe for week view spanning months, well get current month events
        // Optimization: In a real app we'd fetch range based on view
        setEvents(getEventsByMonth(year, month));
        setTasks(getTasks());
        setStreaks(getStreaks());
    };

    // Navigation
    const nextPeriod = () => {
        if (viewType === 'month') setCurrentDate(addMonths(currentDate, 1));
        else if (viewType === 'week') setCurrentDate(addWeeks(currentDate, 1));
        else setCurrentDate(addDays(currentDate, 1));
    };

    const prevPeriod = () => {
        if (viewType === 'month') setCurrentDate(subMonths(currentDate, 1));
        else if (viewType === 'week') setCurrentDate(subWeeks(currentDate, 1));
        else setCurrentDate(addDays(currentDate, -1));
    };

    const goToToday = () => {
        const now = new Date();
        setCurrentDate(now);
        setSelectedDate(now);
    };

    // Calculate dates for current view
    const viewDates = useMemo(() => {
        if (viewType === 'month') {
            const monthStart = startOfMonth(currentDate);
            const monthEnd = endOfMonth(monthStart);
            const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
            const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });
            return eachDayOfInterval({ start: startDate, end: endDate });
        } else if (viewType === 'week') {
            const start = startOfWeek(currentDate, { weekStartsOn: 1 });
            const end = endOfWeek(currentDate, { weekStartsOn: 1 });
            return eachDayOfInterval({ start, end });
        } else {
            return [currentDate];
        }
    }, [currentDate, viewType]);

    // Get Data for a specific date
    const getDateData = (date) => {
        if (!date) return { dayTasks: [], dayEvents: [], completedTasks: 0, totalTasks: 0 };
        const dateStr = format(date, 'yyyy-MM-dd');
        const dayTasks = tasks.filter(t => t.dueDate === dateStr);
        // Expand recurring events here if we had complex logic, for now assume flat events
        const dayEvents = events.filter(e => {
            // Handle simple recurrence for display (virtual expansion)
            if (e.recurrence === 'daily') return true; // Simplified, would need start date check
            if (e.recurrence === 'weekly' && e.date && new Date(e.date).getDay() === date.getDay()) return true;
            return e.date === dateStr;
        });

        // Filter out recurring events that started AFTER this date
        const validEvents = dayEvents.filter(e => !e.date || new Date(e.date) <= date);

        const completedTasks = dayTasks.filter(t => t.completed).length;
        const totalTasks = dayTasks.length;

        return { dayTasks, dayEvents: validEvents, completedTasks, totalTasks };
    };

    // Forms
    const [eventForm, setEventForm] = useState({
        title: '',
        date: format(new Date(), 'yyyy-MM-dd'),
        time: '',
        category: 'task',
        description: '',
        color: '#6366f1',
        recurrence: 'none', // none, daily, weekly, monthly
    });

    const [bulkText, setBulkText] = useState('');

    const handleAddEvent = () => {
        if (!eventForm.title.trim()) return;

        // Handle Recurrence by creating individual events (Simplest implementation for now)
        // Or store as recurring. Let's store as regular events for now to keep it simple
        // unless 'daily' is chosen, then we might flood. 
        // For this iteration, let's just save the event with recurrence metadata
        // and handle visual expansion in `getDateData` (implemented partially above).

        addCalendarEvent({
            ...eventForm,
            id: crypto.randomUUID()
        });

        setShowAddEvent(false);
        resetForm();
        loadData();
    };

    const handleBulkAdd = () => {
        const lines = bulkText.split('\n');
        lines.forEach(line => {
            if (!line.trim()) return;

            // Try parse time: "14:00 Meeting" or "Meeting at 2pm"
            let time = '';
            let title = line.trim();

            // Regex for HH:MM at start
            const timeMatch = line.match(/^(\d{1,2}:\d{2})\s+(.*)/);
            if (timeMatch) {
                time = timeMatch[1];
                title = timeMatch[2];
            }

            addCalendarEvent({
                title,
                date: format(selectedDate, 'yyyy-MM-dd'),
                time,
                category: 'task',
                color: '#6366f1',
                created: new Date().toISOString()
            });
        });

        setShowBulkAdd(false);
        setBulkText('');
        loadData();
    };

    const handleUpdateEvent = () => {
        if (!eventForm.title.trim() || !editingEvent) return;
        updateCalendarEvent(editingEvent.id, eventForm);
        setEditingEvent(null);
        resetForm();
        loadData();
    };

    const handleDeleteEvent = (eventId) => {
        deleteCalendarEvent(eventId);
        loadData();
    };

    const resetForm = () => {
        setEventForm({
            title: '',
            date: format(selectedDate, 'yyyy-MM-dd'),
            time: '',
            category: 'task',
            description: '',
            color: '#6366f1',
            recurrence: 'none'
        });
    };

    const openEditModal = (event) => {
        setEventForm({
            title: event.title,
            date: event.date,
            time: event.time || '',
            category: event.category || 'task',
            description: event.description || '',
            color: event.color || '#6366f1',
            recurrence: event.recurrence || 'none'
        });
        setEditingEvent(event);
    };

    // Stats
    const weeklyStats = useMemo(() => getProductivityStats(7), [tasks]);
    const selectedDateData = useMemo(() => getDateData(selectedDate), [selectedDate, tasks, events]);

    // --- Renderers ---

    const renderMonthView = () => (
        <div className="calendar-grid month">
            {/* Headers */}
            <div className="grid-header">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
                    <div key={d} className="day-header">{d}</div>
                ))}
            </div>
            {/* Days */}
            <div className="grid-body">
                {viewDates.map((day, idx) => {
                    const { dayEvents, totalTasks, completedTasks } = getDateData(day);
                    const isCurrentMonth = isSameMonth(day, currentDate);
                    const isSelected = isSameDay(day, selectedDate);
                    const isTodayDate = isToday(day);
                    const completion = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

                    return (
                        <div
                            key={idx}
                            onClick={() => setSelectedDate(day)}
                            className={`calendar-day ${isSelected ? 'selected' : ''} ${!isCurrentMonth ? 'dimmed' : ''}`}
                            style={{
                                background: isSelected ? 'var(--accent-primary)' :
                                    isTodayDate ? 'rgba(99, 102, 241, 0.1)' : 'var(--bg-tertiary)',
                                border: isSelected ? '2px solid var(--accent-primary)' :
                                    isTodayDate ? '1px solid var(--accent-primary)' : '1px solid var(--border-secondary)'
                            }}
                        >
                            <span className="day-number" style={{ color: isSelected ? 'white' : 'var(--text-primary)' }}>
                                {format(day, 'd')}
                            </span>

                            {/* Dots */}
                            <div className="day-dots">
                                {totalTasks > 0 && <span className="dot task-dot" style={{ background: completion === 100 ? 'var(--color-success)' : 'var(--color-warning)' }} />}
                                {dayEvents.slice(0, 3).map((e, i) => (
                                    <span key={i} className="dot event-dot" style={{ background: e.color || 'var(--accent-primary)' }} />
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );

    const renderWeekView = () => (
        <div className="week-view">
            <div className="week-header">
                {viewDates.map(day => (
                    <div
                        key={day.toString()}
                        className={`week-day-header ${isSameDay(day, selectedDate) ? 'selected' : ''}`}
                        onClick={() => setSelectedDate(day)}
                        style={{
                            background: isSameDay(day, selectedDate) ? 'var(--accent-primary)' : 'transparent',
                            color: isSameDay(day, selectedDate) ? 'white' : 'var(--text-primary)'
                        }}
                    >
                        <span className="week-day-name">{format(day, 'EEE')}</span>
                        <span className="week-day-num">{format(day, 'd')}</span>
                    </div>
                ))}
            </div>
            <div className="week-body" style={{ height: '500px', overflowY: 'auto' }}>
                {/* Time Grid - 06:00 to 23:00 */}
                {Array.from({ length: 18 }).map((_, i) => {
                    const hour = i + 6; // Start at 6 AM
                    return (
                        <div key={hour} className="time-row">
                            <div className="time-label">{hour}:00</div>
                            <div className="time-cells">
                                {viewDates.map(day => {
                                    const { dayEvents } = getDateData(day);
                                    // Find events at this hour
                                    const eventsAtHour = dayEvents.filter(e => {
                                        if (!e.time) return false;
                                        const h = parseInt(e.time.split(':')[0]);
                                        return h === hour;
                                    });

                                    return (
                                        <div key={day.toString()} className="time-cell">
                                            {eventsAtHour.map(e => (
                                                <div
                                                    key={e.id}
                                                    className="event-chip"
                                                    onClick={() => openEditModal(e)}
                                                    style={{ background: e.color || 'var(--accent-primary)' }}
                                                >
                                                    {e.title}
                                                </div>
                                            ))}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );

    return (
        <div className="calendar-view">
            {/* Header */}
            <header className="page-header">
                <div>
                    <h1 className="page-title"><CalendarIcon size={32} /> Calendar</h1>
                    <p className="page-subtitle">Manage your time and tasks</p>
                </div>
                <div className="header-actions" style={{ display: 'flex', gap: '8px' }}>
                    <div className="view-toggle" style={{ background: 'var(--bg-tertiary)', padding: '4px', borderRadius: '8px', display: 'flex' }}>
                        <button className={`btn-sm ${viewType === 'month' ? 'active' : ''}`} onClick={() => setViewType('month')}>Month</button>
                        <button className={`btn-sm ${viewType === 'week' ? 'active' : ''}`} onClick={() => setViewType('week')}>Week</button>
                        <button className={`btn-sm ${viewType === 'day' ? 'active' : ''}`} onClick={() => setViewType('day')}>Day</button>
                    </div>
                    <button className="btn btn-secondary" onClick={goToToday}>Today</button>
                    <button className="btn btn-secondary" onClick={() => setShowBulkAdd(true)}><LayoutList size={16} /> Bulk</button>
                    <button className="btn btn-primary" onClick={() => { resetForm(); setShowAddEvent(true); }}><Plus size={16} /> Event</button>
                </div>
            </header>

            {/* Navigation */}
            <div className="calendar-controls card">
                <div className="card-body" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <button className="btn btn-ghost" onClick={prevPeriod}><ChevronLeft /></button>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                        {viewType === 'month' ? format(currentDate, 'MMMM yyyy') :
                            viewType === 'week' ? `Week of ${format(startOfWeek(currentDate, { weekStartsOn: 1 }), 'MMM d, yyyy')}` :
                                format(currentDate, 'EEEE, MMMM d, yyyy')}
                    </h2>
                    <button className="btn btn-ghost" onClick={nextPeriod}><ChevronRight /></button>
                </div>
            </div>

            {/* Main View */}
            <div className="grid-2" style={{ marginTop: '20px' }}>
                <div className="card calendar-container" style={{ minHeight: '600px' }}>
                    <div className="card-body">
                        {viewType === 'month' && renderMonthView()}
                        {viewType === 'week' && renderWeekView()}
                        {viewType === 'day' && renderWeekView()} {/* Reuse week view structure usually, or just detailed list */}
                    </div>
                </div>

                {/* Sidebar Details */}
                <div className="sidebar-details">
                    <div className="card">
                        <div className="card-header">
                            <h3 className="card-title">{format(selectedDate, 'EEEE, MMM d')}</h3>
                        </div>
                        <div className="card-body">
                            {/* Tasks & Events List */}
                            {selectedDateData.totalTasks === 0 && selectedDateData.dayEvents.length === 0 ? (
                                <div className="empty-state" style={{ padding: '20px', textAlign: 'center', color: 'var(--text-tertiary)' }}>
                                    No events or tasks.
                                </div>
                            ) : (
                                <div className="details-list">
                                    {selectedDateData.dayEvents.map(e => (
                                        <div key={e.id} className="detail-item event" style={{ borderLeft: `3px solid ${e.color}` }}>
                                            <div className="item-content">
                                                <div className="item-title">{e.title}</div>
                                                <div className="item-meta">{e.time && <span className="time-tag">{e.time}</span>}</div>
                                            </div>
                                            <div className="item-actions">
                                                <button onClick={() => openEditModal(e)}><Edit2 size={14} /></button>
                                                <button onClick={() => handleDeleteEvent(e.id)}><Trash2 size={14} /></button>
                                            </div>
                                        </div>
                                    ))}
                                    {selectedDateData.dayTasks.map(t => (
                                        <div key={t.id} className="detail-item task">
                                            <div className="item-content">
                                                <div className={`item-title ${t.completed ? 'completed' : ''}`}>{t.title}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modals */}
            {(showAddEvent || editingEvent) && (
                <div className="modal-overlay" onClick={() => { setShowAddEvent(false); setEditingEvent(null); }}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <h3>{editingEvent ? 'Edit Event' : 'Add Event'}</h3>
                        <div className="form-group">
                            <label>Title</label>
                            <input className="form-input" value={eventForm.title} onChange={e => setEventForm({ ...eventForm, title: e.target.value })} autoFocus />
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Date</label>
                                <input type="date" className="form-input" value={eventForm.date} onChange={e => setEventForm({ ...eventForm, date: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>Time</label>
                                <input type="time" className="form-input" value={eventForm.time} onChange={e => setEventForm({ ...eventForm, time: e.target.value })} />
                            </div>
                        </div>
                        <div className="form-group">
                            <label>Recurrence</label>
                            <select className="form-input" value={eventForm.recurrence} onChange={e => setEventForm({ ...eventForm, recurrence: e.target.value })}>
                                <option value="none">None</option>
                                <option value="daily">Daily</option>
                                <option value="weekly">Weekly</option>
                                <option value="monthly">Monthly</option>
                            </select>
                        </div>
                        <div className="modal-actions">
                            <button className="btn btn-secondary" onClick={() => { setShowAddEvent(false); setEditingEvent(null); }}>Cancel</button>
                            <button className="btn btn-primary" onClick={editingEvent ? handleUpdateEvent : handleAddEvent}>Save</button>
                        </div>
                    </div>
                </div>
            )}

            {showBulkAdd && (
                <div className="modal-overlay" onClick={() => setShowBulkAdd(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <h3>Bulk Add Tasks</h3>
                        <p style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>Enter tasks, one per line. Start with time for parsing (e.g. "14:00 Meeting")</p>
                        <textarea
                            className="form-input"
                            style={{ minHeight: '200px' }}
                            value={bulkText}
                            onChange={e => setBulkText(e.target.value)}
                            placeholder="09:00 Daily Standup\n10:30 Coding Focus\nReview PRs"
                        />
                        <div className="modal-actions">
                            <button className="btn btn-secondary" onClick={() => setShowBulkAdd(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={handleBulkAdd}>Add All</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default CalendarView;

// CSS Styles (Inline for now or added to index.css)
// .calendar-grid { display: grid; flex: 1; ... }
// .calendar-day { ... }
// .week-view { ... }
// .week-body { ... }
// .time-row { display: grid; grid-template-columns: 60px 1fr; ... }
