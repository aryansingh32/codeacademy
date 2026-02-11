import React from 'react';

const ShimmerBlock = ({ width = '100%', height = '20px', borderRadius = '8px', style = {} }) => (
    <div
        className="shimmer-block"
        style={{
            width,
            height,
            borderRadius,
            ...style
        }}
    />
);

const ShimmerCard = () => (
    <div className="shimmer-card">
        <div className="shimmer-card-header">
            <ShimmerBlock width="40px" height="40px" borderRadius="50%" />
            <div style={{ flex: 1 }}>
                <ShimmerBlock width="60%" height="14px" style={{ marginBottom: '8px' }} />
                <ShimmerBlock width="40%" height="12px" />
            </div>
        </div>
        <ShimmerBlock width="100%" height="16px" style={{ marginTop: '16px' }} />
        <ShimmerBlock width="80%" height="16px" style={{ marginTop: '8px' }} />
        <ShimmerBlock width="100%" height="32px" style={{ marginTop: '16px' }} borderRadius="6px" />
    </div>
);

const ShimmerRow = () => (
    <div className="shimmer-card" style={{
        padding: '12px',
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        height: '60px'
    }}>
        <ShimmerBlock width="20px" height="20px" borderRadius="50%" />
        <div style={{ flex: 1 }}>
            <ShimmerBlock width="40%" height="14px" style={{ marginBottom: '6px' }} />
            <ShimmerBlock width="25%" height="10px" />
        </div>
        <ShimmerBlock width="24px" height="24px" borderRadius="6px" />
    </div>
);

const ShimmerList = ({ count = 3, type = 'card', style = {} }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', ...style }}>
        {Array.from({ length: count }).map((_, i) => (
            type === 'row' ? <ShimmerRow key={i} /> : <ShimmerCard key={i} />
        ))}
    </div>
);

const ShimmerDashboard = () => (
    <div className="shimmer-dashboard">
        {/* Quick Stats Row */}
        <div className="shimmer-stats-row">
            {[1, 2, 3, 4].map(i => (
                <div key={i} className="shimmer-stat-card">
                    <ShimmerBlock width="48px" height="48px" borderRadius="12px" />
                    <ShimmerBlock width="60%" height="14px" style={{ marginTop: '12px' }} />
                    <ShimmerBlock width="40%" height="22px" style={{ marginTop: '6px' }} />
                </div>
            ))}
        </div>
        {/* Main Content */}
        <ShimmerList count={3} type="row" style={{ marginTop: '20px' }} />
    </div>
);

const ShimmerProfile = () => (
    <div className="shimmer-profile">
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
            <ShimmerBlock width="80px" height="80px" borderRadius="50%" />
            <ShimmerBlock width="120px" height="18px" />
            <ShimmerBlock width="80px" height="14px" />
        </div>
        <ShimmerList count={3} type="row" />
    </div>
);

export { ShimmerBlock, ShimmerCard, ShimmerRow, ShimmerList, ShimmerDashboard, ShimmerProfile };
export default ShimmerCard;
