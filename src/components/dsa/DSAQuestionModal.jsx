import { useState } from 'react';
import { X, Clock, FileText, Link2, Save, RotateCcw } from 'lucide-react';
import { format } from 'date-fns';

function DSAQuestionModal({ question, completed, onClose, onSave }) {
    const [formData, setFormData] = useState({
        timeTaken: completed?.timeTaken || '',
        attempts: completed?.attempts || 1,
        notes: completed?.notes || '',
        codeLink: completed?.codeLink || '',
        needsRevision: completed?.needsRevision || false,
        nextRevisionDate: completed?.nextRevisionDate || ''
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(question.id, {
            ...question,
            ...formData,
            completedAt: completed?.completedAt || new Date().toISOString()
        });
        onClose();
    };

    const getNextRevisionDates = () => {
        const today = new Date();
        return [
            { label: 'Tomorrow', date: format(new Date(today.setDate(today.getDate() + 1)), 'yyyy-MM-dd') },
            { label: '3 Days', date: format(new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd') },
            { label: '1 Week', date: format(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd') },
            { label: '2 Weeks', date: format(new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd') },
            { label: '1 Month', date: format(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd') }
        ];
    };

    const diffColor = question.difficulty === 'easy' ? '#22c55e' :
        question.difficulty === 'medium' ? '#f59e0b' : '#ef4444';

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '600px' }}>
                <div className="modal-header">
                    <div>
                        <h3 className="modal-title" style={{ marginBottom: '4px' }}>{question.title}</h3>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                            <span style={{
                                fontSize: '11px', padding: '2px 8px', borderRadius: '12px',
                                background: `${diffColor}20`, color: diffColor
                            }}>{question.difficulty}</span>
                            <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>{question.pattern}</span>
                        </div>
                    </div>
                    <button className="modal-close" onClick={onClose}><X size={20} /></button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        {/* Time & Attempts */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                            <div className="form-group">
                                <label className="form-label"><Clock size={14} /> Time Taken (minutes)</label>
                                <input type="number" className="form-input" min="1" max="300"
                                    value={formData.timeTaken}
                                    onChange={e => setFormData({ ...formData, timeTaken: parseInt(e.target.value) || '' })}
                                    placeholder="e.g., 25" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Attempts</label>
                                <input type="number" className="form-input" min="1" max="20"
                                    value={formData.attempts}
                                    onChange={e => setFormData({ ...formData, attempts: parseInt(e.target.value) || 1 })} />
                            </div>
                        </div>

                        {/* Code Link */}
                        <div className="form-group" style={{ marginBottom: '16px' }}>
                            <label className="form-label"><Link2 size={14} /> Solution Code Link</label>
                            <input type="url" className="form-input"
                                value={formData.codeLink}
                                onChange={e => setFormData({ ...formData, codeLink: e.target.value })}
                                placeholder="https://github.com/..." />
                        </div>

                        {/* Notes */}
                        <div className="form-group" style={{ marginBottom: '16px' }}>
                            <label className="form-label"><FileText size={14} /> Notes</label>
                            <textarea className="form-input" rows="4"
                                value={formData.notes}
                                onChange={e => setFormData({ ...formData, notes: e.target.value })}
                                placeholder="Key insights, approach used, edge cases..." />
                        </div>

                        {/* Revision Scheduler */}
                        <div style={{
                            padding: '16px', background: 'var(--bg-tertiary)',
                            borderRadius: 'var(--radius-md)', marginBottom: '16px'
                        }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginBottom: '12px' }}>
                                <input type="checkbox" checked={formData.needsRevision}
                                    onChange={e => setFormData({ ...formData, needsRevision: e.target.checked })}
                                    style={{ width: '18px', height: '18px' }} />
                                <RotateCcw size={16} />
                                <span style={{ fontWeight: 500 }}>Schedule for Revision</span>
                            </label>

                            {formData.needsRevision && (
                                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                    {getNextRevisionDates().map(opt => (
                                        <button key={opt.label} type="button"
                                            onClick={() => setFormData({ ...formData, nextRevisionDate: opt.date })}
                                            style={{
                                                padding: '6px 12px', fontSize: '12px',
                                                background: formData.nextRevisionDate === opt.date ? 'var(--accent-primary)' : 'var(--bg-card)',
                                                color: formData.nextRevisionDate === opt.date ? 'white' : 'var(--text-secondary)',
                                                border: '1px solid var(--border-secondary)',
                                                borderRadius: 'var(--radius-md)', cursor: 'pointer'
                                            }}>{opt.label}</button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn btn-primary"><Save size={16} /> Save Details</button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default DSAQuestionModal;
