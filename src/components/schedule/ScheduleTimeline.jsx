import { Clock } from 'lucide-react';

function ScheduleTimeline({ blocks = [] }) {
    const now = new Date();
    const currentTimeStr = now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    });

    const isCurrentBlock = (block) => {
        // Simple check if current time falls within block
        return currentTimeStr >= block.start && currentTimeStr <= block.end;
    };

    const isPastBlock = (block) => {
        return currentTimeStr > block.end;
    };

    if (!blocks || blocks.length === 0) {
        return (
            <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-tertiary)' }}>
                No schedule blocks defined
            </div>
        );
    }

    return (
        <div className="schedule-timeline">
            {blocks.map((block, index) => {
                const isCurrent = isCurrentBlock(block);
                const isPast = isPastBlock(block);

                return (
                    <div
                        key={block.id || index}
                        className={`schedule-block ${isCurrent ? 'current' : ''} ${isPast ? 'past' : ''}`}
                        style={{
                            padding: '16px',
                            marginBottom: '12px',
                            background: isCurrent
                                ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(139, 92, 246, 0.15) 100%)'
                                : 'var(--bg-tertiary)',
                            borderRadius: 'var(--radius-md)',
                            border: isCurrent
                                ? '1px solid var(--accent-primary)'
                                : '1px solid var(--border-secondary)',
                            opacity: isPast ? 0.6 : 1,
                            transition: 'all 0.3s ease'
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{
                                    width: '8px',
                                    height: '8px',
                                    borderRadius: '50%',
                                    background: isCurrent ? 'var(--color-success)' : isPast ? 'var(--text-tertiary)' : 'var(--accent-primary)',
                                    boxShadow: isCurrent ? '0 0 8px var(--color-success)' : 'none'
                                }} />
                                <div>
                                    <h4 style={{
                                        fontWeight: 600,
                                        marginBottom: '2px',
                                        color: isPast ? 'var(--text-tertiary)' : 'var(--text-primary)'
                                    }}>
                                        {block.title}
                                    </h4>
                                    {block.description && (
                                        <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
                                            {block.description}
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px',
                                fontSize: '13px',
                                color: 'var(--text-secondary)'
                            }}>
                                <Clock size={14} />
                                <span>{block.start} - {block.end}</span>
                            </div>
                        </div>

                        {isCurrent && (
                            <div style={{
                                marginTop: '8px',
                                padding: '6px 10px',
                                background: 'rgba(34, 197, 94, 0.15)',
                                borderRadius: 'var(--radius-sm)',
                                fontSize: '11px',
                                color: 'var(--color-success)',
                                fontWeight: 500,
                                display: 'inline-block'
                            }}>
                                🟢 Currently Active
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}

export default ScheduleTimeline;
