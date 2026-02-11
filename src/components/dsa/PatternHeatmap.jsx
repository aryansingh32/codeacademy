import { useMemo } from 'react';

function PatternHeatmap({ completedQuestions, allQuestions }) {
    const patternData = useMemo(() => {
        const patterns = {};

        // Count all patterns
        allQuestions.forEach(q => {
            if (q.pattern) {
                if (!patterns[q.pattern]) {
                    patterns[q.pattern] = { total: 0, solved: 0 };
                }
                patterns[q.pattern].total++;
            }
        });

        // Count solved
        Object.values(completedQuestions).forEach(q => {
            if (q.pattern && patterns[q.pattern]) {
                patterns[q.pattern].solved++;
            }
        });

        return Object.entries(patterns)
            .map(([name, data]) => ({
                name,
                total: data.total,
                solved: data.solved,
                percentage: data.total > 0 ? Math.round((data.solved / data.total) * 100) : 0
            }))
            .sort((a, b) => b.total - a.total)
            .slice(0, 20);
    }, [completedQuestions, allQuestions]);

    const getColor = (percentage) => {
        if (percentage === 0) return 'rgba(100, 116, 139, 0.2)';
        if (percentage < 25) return 'rgba(239, 68, 68, 0.6)';
        if (percentage < 50) return 'rgba(245, 158, 11, 0.6)';
        if (percentage < 75) return 'rgba(34, 197, 94, 0.6)';
        return 'rgba(34, 197, 94, 0.9)';
    };

    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '8px' }}>
            {patternData.map(pattern => (
                <div key={pattern.name} style={{
                    padding: '12px',
                    background: getColor(pattern.percentage),
                    borderRadius: 'var(--radius-md)',
                    textAlign: 'center',
                    transition: 'transform 0.2s',
                    cursor: 'default'
                }}
                    onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.02)'}
                    onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
                    <div style={{ fontSize: '11px', fontWeight: 600, marginBottom: '4px', color: 'white' }}>
                        {pattern.name.length > 18 ? pattern.name.slice(0, 16) + '...' : pattern.name}
                    </div>
                    <div style={{ fontSize: '16px', fontWeight: 700, color: 'white' }}>
                        {pattern.solved}/{pattern.total}
                    </div>
                    <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.8)' }}>
                        {pattern.percentage}%
                    </div>
                </div>
            ))}
        </div>
    );
}

export default PatternHeatmap;
