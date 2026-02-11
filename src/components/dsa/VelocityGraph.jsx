import { useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import { format, subDays, eachDayOfInterval } from 'date-fns';

function VelocityGraph({ completedQuestions }) {
    const velocityData = useMemo(() => {
        const today = new Date();
        const days = eachDayOfInterval({
            start: subDays(today, 29),
            end: today
        });

        const dailyCounts = days.map(day => {
            const dateStr = format(day, 'yyyy-MM-dd');
            const count = Object.values(completedQuestions).filter(q => {
                if (!q.completedAt) return false;
                return format(new Date(q.completedAt), 'yyyy-MM-dd') === dateStr;
            }).length;
            return { date: format(day, 'MMM d'), count };
        });

        // Calculate 7-day moving average
        const movingAvg = dailyCounts.map((_, idx) => {
            const start = Math.max(0, idx - 6);
            const slice = dailyCounts.slice(start, idx + 1);
            const avg = slice.reduce((sum, d) => sum + d.count, 0) / slice.length;
            return Math.round(avg * 10) / 10;
        });

        return { labels: dailyCounts.map(d => d.date), counts: dailyCounts.map(d => d.count), movingAvg };
    }, [completedQuestions]);

    const chartData = {
        labels: velocityData.labels,
        datasets: [
            {
                label: 'Problems Solved',
                data: velocityData.counts,
                borderColor: 'rgba(99, 102, 241, 0.8)',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                fill: true,
                tension: 0.3,
                pointRadius: 2
            },
            {
                label: '7-Day Average',
                data: velocityData.movingAvg,
                borderColor: 'rgba(245, 158, 11, 1)',
                borderDash: [5, 5],
                fill: false,
                tension: 0.4,
                pointRadius: 0
            }
        ]
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            x: { grid: { display: false }, ticks: { color: 'var(--text-tertiary)', font: { size: 9 }, maxTicksLimit: 10 } },
            y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: 'var(--text-tertiary)', stepSize: 1 } }
        },
        plugins: {
            legend: { position: 'bottom', labels: { color: 'var(--text-secondary)', boxWidth: 12, padding: 15 } }
        }
    };

    const totalThisMonth = velocityData.counts.reduce((a, b) => a + b, 0);
    const avgPerDay = (totalThisMonth / 30).toFixed(1);

    return (
        <div>
            <div style={{ display: 'flex', gap: '24px', marginBottom: '16px' }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--accent-primary)' }}>{totalThisMonth}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>Last 30 Days</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-warning)' }}>{avgPerDay}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>Avg/Day</div>
                </div>
            </div>
            <div style={{ height: '200px' }}>
                <Line data={chartData} options={options} />
            </div>
        </div>
    );
}

export default VelocityGraph;
