import { useMemo } from 'react';
import { Calendar, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { format, isToday, isBefore, parseISO } from 'date-fns';

function RevisionScheduler({ completedQuestions, onQuestionClick }) {
    const revisionData = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const needsRevision = Object.entries(completedQuestions)
            .filter(([_, q]) => q.needsRevision && q.nextRevisionDate)
            .map(([id, q]) => ({ id, ...q, revisionDate: parseISO(q.nextRevisionDate) }))
            .sort((a, b) => a.revisionDate - b.revisionDate);

        const overdue = needsRevision.filter(q => isBefore(q.revisionDate, today) && !isToday(q.revisionDate));
        const dueToday = needsRevision.filter(q => isToday(q.revisionDate));
        const upcoming = needsRevision.filter(q => q.revisionDate > today);

        return { overdue, dueToday, upcoming, total: needsRevision.length };
    }, [completedQuestions]);

    const QuestionItem = ({ q, type }) => (
        <div onClick={() => onQuestionClick?.(q)} style={{
            display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 12px',
            background: type === 'overdue' ? 'rgba(239, 68, 68, 0.1)' :
                type === 'today' ? 'rgba(245, 158, 11, 0.1)' : 'var(--bg-tertiary)',
            borderRadius: 'var(--radius-md)', marginBottom: '6px', cursor: 'pointer',
            border: `1px solid ${type === 'overdue' ? 'rgba(239, 68, 68, 0.3)' :
                type === 'today' ? 'rgba(245, 158, 11, 0.3)' : 'var(--border-secondary)'}`
        }}>
            {type === 'overdue' && <AlertCircle size={16} style={{ color: '#ef4444' }} />}
            {type === 'today' && <Clock size={16} style={{ color: '#f59e0b' }} />}
            {type === 'upcoming' && <Calendar size={16} style={{ color: 'var(--text-tertiary)' }} />}
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '13px', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {q.title}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
                    {q.pattern} • {q.difficulty}
                </div>
            </div>
            <span style={{ fontSize: '11px', color: type === 'overdue' ? '#ef4444' : 'var(--text-tertiary)' }}>
                {format(q.revisionDate, 'MMM d')}
            </span>
        </div>
    );

    if (revisionData.total === 0) {
        return (
            <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-tertiary)' }}>
                <Calendar size={32} style={{ opacity: 0.5, marginBottom: '8px' }} />
                <p>No revisions scheduled</p>
                <p style={{ fontSize: '12px' }}>Mark questions for revision to see them here</p>
            </div>
        );
    }

    return (
        <div>
            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '16px' }}>
                <div style={{ textAlign: 'center', padding: '12px', background: 'rgba(239, 68, 68, 0.1)', borderRadius: 'var(--radius-md)' }}>
                    <div style={{ fontSize: '20px', fontWeight: 700, color: '#ef4444' }}>{revisionData.overdue.length}</div>
                    <div style={{ fontSize: '10px', color: 'var(--text-tertiary)' }}>Overdue</div>
                </div>
                <div style={{ textAlign: 'center', padding: '12px', background: 'rgba(245, 158, 11, 0.1)', borderRadius: 'var(--radius-md)' }}>
                    <div style={{ fontSize: '20px', fontWeight: 700, color: '#f59e0b' }}>{revisionData.dueToday.length}</div>
                    <div style={{ fontSize: '10px', color: 'var(--text-tertiary)' }}>Due Today</div>
                </div>
                <div style={{ textAlign: 'center', padding: '12px', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
                    <div style={{ fontSize: '20px', fontWeight: 700 }}>{revisionData.upcoming.length}</div>
                    <div style={{ fontSize: '10px', color: 'var(--text-tertiary)' }}>Upcoming</div>
                </div>
            </div>

            {/* Lists */}
            <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                {revisionData.overdue.length > 0 && (
                    <div style={{ marginBottom: '12px' }}>
                        <div style={{ fontSize: '11px', fontWeight: 600, color: '#ef4444', marginBottom: '6px' }}>OVERDUE</div>
                        {revisionData.overdue.slice(0, 5).map(q => <QuestionItem key={q.id} q={q} type="overdue" />)}
                    </div>
                )}
                {revisionData.dueToday.length > 0 && (
                    <div style={{ marginBottom: '12px' }}>
                        <div style={{ fontSize: '11px', fontWeight: 600, color: '#f59e0b', marginBottom: '6px' }}>DUE TODAY</div>
                        {revisionData.dueToday.map(q => <QuestionItem key={q.id} q={q} type="today" />)}
                    </div>
                )}
                {revisionData.upcoming.length > 0 && (
                    <div>
                        <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-tertiary)', marginBottom: '6px' }}>UPCOMING</div>
                        {revisionData.upcoming.slice(0, 5).map(q => <QuestionItem key={q.id} q={q} type="upcoming" />)}
                    </div>
                )}
            </div>
        </div>
    );
}

export default RevisionScheduler;
