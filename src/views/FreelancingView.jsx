import { useState, useEffect } from 'react';
import {
    Briefcase, Plus, Send, Users, DollarSign,
    Target, TrendingUp, MessageSquare, Calendar
} from 'lucide-react';

import { getFreelancing, updateFreelancing } from '../services/dataService';

function FreelancingView({ refreshData }) {
    const [data, setData] = useState(null);
    const [showAddProposal, setShowAddProposal] = useState(false);
    const [showAddClient, setShowAddClient] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = () => {
        setData(getFreelancing());
    };

    const handleSendProposal = () => {
        const updated = {
            ...data,
            proposalsSent: (data?.proposalsSent || 0) + 1
        };
        updateFreelancing(updated);
        loadData();
        refreshData();
    };

    const handleAddResponse = () => {
        const updated = {
            ...data,
            responses: (data?.responses || 0) + 1
        };
        updateFreelancing(updated);
        loadData();
        refreshData();
    };

    const handleAddClient = (client) => {
        const updated = {
            ...data,
            clients: [...(data?.clients || []), {
                ...client,
                id: Date.now(),
                addedAt: new Date().toISOString()
            }]
        };
        updateFreelancing(updated);
        setShowAddClient(false);
        loadData();
        refreshData();
    };

    const addToPipeline = (lead) => {
        const updated = {
            ...data,
            pipeline: [...(data?.pipeline || []), {
                ...lead,
                id: Date.now(),
                addedAt: new Date().toISOString(),
                status: 'new'
            }]
        };
        updateFreelancing(updated);
        loadData();
        refreshData();
    };

    const updatePipelineStatus = (leadId, status) => {
        const pipeline = data?.pipeline?.map(lead =>
            lead.id === leadId ? { ...lead, status } : lead
        ) || [];
        updateFreelancing({ ...data, pipeline });
        loadData();
    };

    const responseRate = data?.proposalsSent > 0
        ? Math.round((data.responses / data.proposalsSent) * 100)
        : 0;

    const todayProposals = 3; // Track today's proposals

    return (
        <div className="freelancing-view">
            {/* Header */}
            <header className="page-header">
                <div>
                    <h1 className="page-title">
                        <Briefcase size={32} style={{ display: 'inline', marginRight: '12px' }} />
                        Freelancing Hub
                    </h1>
                    <p className="page-subtitle">
                        Track proposals, clients, and your freelance pipeline
                    </p>
                </div>
                <button className="btn btn-primary" onClick={handleSendProposal}>
                    <Send size={18} />
                    Log Proposal Sent
                </button>
            </header>

            {/* Daily Target */}
            <div style={{
                padding: '20px',
                background: 'linear-gradient(135deg, rgba(20, 184, 166, 0.15) 0%, rgba(99, 102, 241, 0.1) 100%)',
                borderRadius: 'var(--radius-xl)',
                border: '1px solid rgba(20, 184, 166, 0.3)',
                marginBottom: '24px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <div>
                    <h3 style={{ marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Target size={20} style={{ color: 'var(--color-freelancing)' }} />
                        Daily Outreach Target
                    </h3>
                    <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
                        Send {data?.dailyTarget || 5} proposals today to build momentum
                    </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '32px', fontWeight: 700, color: 'var(--color-freelancing)' }}>
                        {todayProposals}/{data?.dailyTarget || 5}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
                        proposals today
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-card-header">
                        <div className="stat-card-icon" style={{ background: 'rgba(20, 184, 166, 0.2)', color: 'var(--color-freelancing)' }}>
                            <Send size={20} />
                        </div>
                    </div>
                    <div className="stat-card-value">{data?.proposalsSent || 0}</div>
                    <div className="stat-card-label">Total Proposals Sent</div>
                </div>

                <div className="stat-card">
                    <div className="stat-card-header">
                        <div className="stat-card-icon success">
                            <MessageSquare size={20} />
                        </div>
                    </div>
                    <div className="stat-card-value">{data?.responses || 0}</div>
                    <div className="stat-card-label">Responses Received</div>
                </div>

                <div className="stat-card">
                    <div className="stat-card-header">
                        <div className="stat-card-icon primary">
                            <TrendingUp size={20} />
                        </div>
                    </div>
                    <div className="stat-card-value">{responseRate}%</div>
                    <div className="stat-card-label">Response Rate</div>
                </div>

                <div className="stat-card">
                    <div className="stat-card-header">
                        <div className="stat-card-icon warning">
                            <Users size={20} />
                        </div>
                    </div>
                    <div className="stat-card-value">{data?.clients?.length || 0}</div>
                    <div className="stat-card-label">Active Clients</div>
                </div>
            </div>

            {/* Main Content */}
            <div className="grid-2" style={{ marginTop: '24px' }}>
                {/* Left Column */}
                <div>
                    {/* Quick Actions */}
                    <div className="card">
                        <div className="card-header">
                            <h2 className="card-title">⚡ Quick Actions</h2>
                        </div>
                        <div className="card-body">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <button
                                    className="btn btn-primary w-full"
                                    style={{ justifyContent: 'flex-start' }}
                                    onClick={handleSendProposal}
                                >
                                    <Send size={18} />
                                    Log Proposal Sent (+1)
                                </button>
                                <button
                                    className="btn btn-secondary w-full"
                                    style={{ justifyContent: 'flex-start' }}
                                    onClick={handleAddResponse}
                                >
                                    <MessageSquare size={18} />
                                    Log Response Received (+1)
                                </button>
                                <button
                                    className="btn btn-secondary w-full"
                                    style={{ justifyContent: 'flex-start' }}
                                    onClick={() => setShowAddClient(true)}
                                >
                                    <Users size={18} />
                                    Add New Client
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Clients */}
                    <div className="card" style={{ marginTop: '20px' }}>
                        <div className="card-header">
                            <h2 className="card-title">
                                <Users size={20} />
                                Clients
                            </h2>
                        </div>
                        <div className="card-body">
                            {(!data?.clients || data.clients.length === 0) ? (
                                <div style={{ textAlign: 'center', color: 'var(--text-tertiary)', padding: '20px' }}>
                                    No clients yet. Keep sending those proposals! 💪
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    {data.clients.map((client, i) => (
                                        <div
                                            key={i}
                                            style={{
                                                padding: '16px',
                                                background: 'var(--bg-tertiary)',
                                                borderRadius: 'var(--radius-md)',
                                                borderLeft: '3px solid var(--color-freelancing)'
                                            }}
                                        >
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                                <strong>{client.name}</strong>
                                                <span style={{
                                                    fontSize: '12px',
                                                    padding: '2px 8px',
                                                    background: client.status === 'active'
                                                        ? 'rgba(34, 197, 94, 0.2)'
                                                        : 'rgba(245, 158, 11, 0.2)',
                                                    color: client.status === 'active' ? 'var(--color-success)' : 'var(--color-warning)',
                                                    borderRadius: 'var(--radius-full)'
                                                }}>
                                                    {client.status || 'active'}
                                                </span>
                                            </div>
                                            <div style={{ fontSize: '13px', color: 'var(--text-tertiary)' }}>
                                                {client.project || 'No project specified'}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column */}
                <div>
                    {/* Pipeline */}
                    <div className="card">
                        <div className="card-header">
                            <h2 className="card-title">
                                📊 Pipeline
                            </h2>
                            <button
                                className="btn btn-secondary btn-sm"
                                onClick={() => {
                                    const name = prompt('Lead/Opportunity name:');
                                    if (name) addToPipeline({ name });
                                }}
                            >
                                <Plus size={14} />
                                Add Lead
                            </button>
                        </div>
                        <div className="card-body">
                            {(!data?.pipeline || data.pipeline.length === 0) ? (
                                <div style={{ textAlign: 'center', color: 'var(--text-tertiary)', padding: '20px' }}>
                                    No leads in pipeline. Add potential opportunities!
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    {data.pipeline.map((lead, i) => (
                                        <div
                                            key={i}
                                            style={{
                                                padding: '12px',
                                                background: 'var(--bg-tertiary)',
                                                borderRadius: 'var(--radius-md)',
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center'
                                            }}
                                        >
                                            <span>{lead.name}</span>
                                            <select
                                                value={lead.status}
                                                onChange={(e) => updatePipelineStatus(lead.id, e.target.value)}
                                                style={{
                                                    background: 'var(--bg-primary)',
                                                    border: '1px solid var(--border-primary)',
                                                    borderRadius: 'var(--radius-sm)',
                                                    color: 'var(--text-primary)',
                                                    padding: '4px 8px',
                                                    fontSize: '12px'
                                                }}
                                            >
                                                <option value="new">New</option>
                                                <option value="contacted">Contacted</option>
                                                <option value="negotiating">Negotiating</option>
                                                <option value="won">Won</option>
                                                <option value="lost">Lost</option>
                                            </select>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Tips & Strategies */}
                    <div className="card" style={{ marginTop: '20px' }}>
                        <div className="card-header">
                            <h2 className="card-title">💡 Outreach Tips</h2>
                        </div>
                        <div className="card-body">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <div className="ai-insight">
                                    <div className="ai-insight-icon">🎯</div>
                                    <div className="ai-insight-content">
                                        <h4>Personalize Every Proposal</h4>
                                        <p>Reference specific details from the job post to stand out from generic applications.</p>
                                    </div>
                                </div>
                                <div className="ai-insight">
                                    <div className="ai-insight-icon">⏰</div>
                                    <div className="ai-insight-content">
                                        <h4>Respond Quickly</h4>
                                        <p>Reply to new job posts within the first hour for 4x higher response rates.</p>
                                    </div>
                                </div>
                                <div className="ai-insight">
                                    <div className="ai-insight-icon">📝</div>
                                    <div className="ai-insight-content">
                                        <h4>Show, Don't Tell</h4>
                                        <p>Include links to relevant portfolio pieces that demonstrate similar work.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Gig Ideas */}
                    <div className="card" style={{ marginTop: '20px' }}>
                        <div className="card-header">
                            <h2 className="card-title">🚀 Gig Ideas</h2>
                        </div>
                        <div className="card-body">
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                {[
                                    'Flutter App Development',
                                    'REST API Development',
                                    'Mobile UI/UX Design',
                                    'Backend Integration',
                                    'Firebase Setup',
                                    'State Management',
                                    'Bug Fixing',
                                    'Code Review',
                                    'App Optimization'
                                ].map((gig, i) => (
                                    <span
                                        key={i}
                                        style={{
                                            padding: '8px 16px',
                                            background: 'var(--bg-tertiary)',
                                            borderRadius: 'var(--radius-full)',
                                            fontSize: '13px',
                                            color: 'var(--text-secondary)',
                                            border: '1px solid var(--border-secondary)'
                                        }}
                                    >
                                        {gig}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Add Client Modal */}
            {showAddClient && (
                <AddClientModal
                    onClose={() => setShowAddClient(false)}
                    onAdd={handleAddClient}
                />
            )}
        </div>
    );
}

// Add Client Modal
function AddClientModal({ onClose, onAdd }) {
    const [formData, setFormData] = useState({
        name: '',
        project: '',
        platform: '',
        status: 'active'
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.name) return;
        onAdd(formData);
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3 className="modal-title">Add New Client</h3>
                    <button className="modal-close" onClick={onClose}>×</button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        <div className="form-group">
                            <label className="form-label">Client Name *</label>
                            <input
                                type="text"
                                className="form-input"
                                placeholder="e.g., John Doe"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Project Description</label>
                            <input
                                type="text"
                                className="form-input"
                                placeholder="e.g., E-commerce Flutter App"
                                value={formData.project}
                                onChange={(e) => setFormData({ ...formData, project: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Platform</label>
                            <select
                                className="form-input form-select"
                                value={formData.platform}
                                onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                            >
                                <option value="">Select platform</option>
                                <option value="upwork">Upwork</option>
                                <option value="fiverr">Fiverr</option>
                                <option value="freelancer">Freelancer.com</option>
                                <option value="linkedin">LinkedIn</option>
                                <option value="direct">Direct Contact</option>
                                <option value="other">Other</option>
                            </select>
                        </div>
                    </div>
                    <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary">
                            Add Client
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default FreelancingView;
