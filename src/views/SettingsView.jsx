import { useState, useEffect } from 'react';
import { Settings, User, Clock, Bell, Download, Upload, Trash2, Save } from 'lucide-react';

import {
    getUserProfile, saveUserProfile, getSettings, saveSettings,
    getSchedule, saveSchedule, exportAllData, importAllData, resetAllData
} from '../services/dataService';
import { DEFAULT_SCHEDULE } from '../utils/constants';

function SettingsView({ refreshData }) {
    const [profile, setProfile] = useState(null);
    const [settings, setSettings] = useState(null);
    const [schedule, setSchedule] = useState({ deepWork: [], college: [] });
    const [activeTab, setActiveTab] = useState('profile');
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = () => {
        setProfile(getUserProfile());
        setSettings(getSettings());
        setSchedule(getSchedule());
    };

    const handleSaveProfile = () => {
        saveUserProfile(profile);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
        refreshData();
    };

    const handleSaveSettings = () => {
        saveSettings(settings);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const handleSaveSchedule = () => {
        saveSchedule(schedule);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const handleExport = () => {
        const data = exportAllData();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `growth-dashboard-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleImport = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const data = JSON.parse(event.target.result);
                    importAllData(data);
                    loadData();
                    refreshData();
                    alert('Data imported successfully!');
                } catch (error) {
                    alert('Failed to import data. Please check the file format.');
                }
            };
            reader.readAsText(file);
        }
    };

    const handleResetData = () => {
        if (confirm('Are you sure you want to reset all data? This action cannot be undone!')) {
            console.log('Resetting all data...');
            resetAllData();
            setTimeout(() => {
                console.log('Reloading...');
                window.location.reload();
            }, 500);
        }
    };

    const updateScheduleBlock = (scheduleType, blockIndex, field, value) => {
        const newSchedule = { ...schedule };
        newSchedule[scheduleType][blockIndex][field] = value;
        setSchedule(newSchedule);
    };

    return (
        <div className="settings-view">
            {/* Header */}
            <header className="page-header">
                <div>
                    <h1 className="page-title">
                        <Settings size={32} style={{ display: 'inline', marginRight: '12px' }} />
                        Settings
                    </h1>
                    <p className="page-subtitle">
                        Customize your dashboard and manage your data
                    </p>
                </div>
                {saved && (
                    <div style={{
                        padding: '8px 16px',
                        background: 'rgba(34, 197, 94, 0.2)',
                        borderRadius: 'var(--radius-full)',
                        color: 'var(--color-success)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    }}>
                        ✓ Saved!
                    </div>
                )}
            </header>

            {/* Tabs */}
            <div className="tabs" style={{ marginBottom: '24px' }}>
                <button
                    className={`tab ${activeTab === 'profile' ? 'active' : ''}`}
                    onClick={() => setActiveTab('profile')}
                >
                    Profile
                </button>
                <button
                    className={`tab ${activeTab === 'schedule' ? 'active' : ''}`}
                    onClick={() => setActiveTab('schedule')}
                >
                    Schedule
                </button>
                <button
                    className={`tab ${activeTab === 'preferences' ? 'active' : ''}`}
                    onClick={() => setActiveTab('preferences')}
                >
                    Preferences
                </button>
                <button
                    className={`tab ${activeTab === 'data' ? 'active' : ''}`}
                    onClick={() => setActiveTab('data')}
                >
                    Data
                </button>
            </div>

            {/* Profile Tab */}
            {activeTab === 'profile' && profile && (
                <div className="card">
                    <div className="card-header">
                        <h2 className="card-title">
                            <User size={20} />
                            Profile Settings
                        </h2>
                    </div>
                    <div className="card-body">
                        <div className="form-group">
                            <label className="form-label">Display Name</label>
                            <input
                                type="text"
                                className="form-input"
                                value={profile.name || ''}
                                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                            />
                        </div>

                        <div style={{
                            padding: '20px',
                            background: 'var(--bg-tertiary)',
                            borderRadius: 'var(--radius-lg)',
                            marginTop: '20px'
                        }}>
                            <h4 style={{ marginBottom: '16px' }}>Your Stats</h4>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                                <div>
                                    <div style={{ fontSize: '24px', fontWeight: 700 }}>{profile.level || 1}</div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>Level</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '24px', fontWeight: 700 }}>{profile.totalXp || 0}</div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>Total XP</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '24px', fontWeight: 700 }}>{profile.stats?.tasksCompleted || 0}</div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>Tasks Done</div>
                                </div>
                            </div>
                        </div>

                        <button className="btn btn-primary" style={{ marginTop: '24px' }} onClick={handleSaveProfile}>
                            <Save size={16} />
                            Save Profile
                        </button>
                    </div>
                </div>
            )}

            {/* Schedule Tab */}
            {activeTab === 'schedule' && (
                <div>
                    {/* Deep Work Schedule */}
                    <div className="card" style={{ marginBottom: '24px' }}>
                        <div className="card-header">
                            <h2 className="card-title">
                                <Clock size={20} />
                                Deep Work Schedule (7 PM - 3 AM)
                            </h2>
                        </div>
                        <div className="card-body">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {schedule.deepWork?.map((block, index) => (
                                    <div
                                        key={block.id}
                                        style={{
                                            padding: '16px',
                                            background: 'var(--bg-tertiary)',
                                            borderRadius: 'var(--radius-md)',
                                            borderLeft: `3px solid var(--accent-primary)`
                                        }}
                                    >
                                        <div style={{ display: 'grid', gridTemplateColumns: '100px 100px 1fr 1fr', gap: '12px' }}>
                                            <div>
                                                <label className="form-label" style={{ fontSize: '11px' }}>Start</label>
                                                <input
                                                    type="time"
                                                    className="form-input"
                                                    value={block.start}
                                                    onChange={(e) => updateScheduleBlock('deepWork', index, 'start', e.target.value)}
                                                />
                                            </div>
                                            <div>
                                                <label className="form-label" style={{ fontSize: '11px' }}>End</label>
                                                <input
                                                    type="time"
                                                    className="form-input"
                                                    value={block.end}
                                                    onChange={(e) => updateScheduleBlock('deepWork', index, 'end', e.target.value)}
                                                />
                                            </div>
                                            <div>
                                                <label className="form-label" style={{ fontSize: '11px' }}>Title</label>
                                                <input
                                                    type="text"
                                                    className="form-input"
                                                    value={block.title}
                                                    onChange={(e) => updateScheduleBlock('deepWork', index, 'title', e.target.value)}
                                                />
                                            </div>
                                            <div>
                                                <label className="form-label" style={{ fontSize: '11px' }}>Description</label>
                                                <input
                                                    type="text"
                                                    className="form-input"
                                                    value={block.description || ''}
                                                    onChange={(e) => updateScheduleBlock('deepWork', index, 'description', e.target.value)}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* College Schedule */}
                    <div className="card" style={{ marginBottom: '24px' }}>
                        <div className="card-header">
                            <h2 className="card-title">
                                <Clock size={20} />
                                College Schedule (9 AM - 4:30 PM)
                            </h2>
                        </div>
                        <div className="card-body">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {schedule.college?.map((block, index) => (
                                    <div
                                        key={block.id}
                                        style={{
                                            padding: '16px',
                                            background: 'var(--bg-tertiary)',
                                            borderRadius: 'var(--radius-md)',
                                            borderLeft: `3px solid var(--color-warning)`
                                        }}
                                    >
                                        <div style={{ display: 'grid', gridTemplateColumns: '100px 100px 1fr 1fr', gap: '12px' }}>
                                            <div>
                                                <label className="form-label" style={{ fontSize: '11px' }}>Start</label>
                                                <input
                                                    type="time"
                                                    className="form-input"
                                                    value={block.start}
                                                    onChange={(e) => updateScheduleBlock('college', index, 'start', e.target.value)}
                                                />
                                            </div>
                                            <div>
                                                <label className="form-label" style={{ fontSize: '11px' }}>End</label>
                                                <input
                                                    type="time"
                                                    className="form-input"
                                                    value={block.end}
                                                    onChange={(e) => updateScheduleBlock('college', index, 'end', e.target.value)}
                                                />
                                            </div>
                                            <div>
                                                <label className="form-label" style={{ fontSize: '11px' }}>Title</label>
                                                <input
                                                    type="text"
                                                    className="form-input"
                                                    value={block.title}
                                                    onChange={(e) => updateScheduleBlock('college', index, 'title', e.target.value)}
                                                />
                                            </div>
                                            <div>
                                                <label className="form-label" style={{ fontSize: '11px' }}>Description</label>
                                                <input
                                                    type="text"
                                                    className="form-input"
                                                    value={block.description || ''}
                                                    onChange={(e) => updateScheduleBlock('college', index, 'description', e.target.value)}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <button className="btn btn-primary" onClick={handleSaveSchedule}>
                        <Save size={16} />
                        Save Schedule
                    </button>
                </div>
            )}

            {/* Preferences Tab */}
            {activeTab === 'preferences' && settings && (
                <div className="card">
                    <div className="card-header">
                        <h2 className="card-title">
                            <Bell size={20} />
                            Preferences
                        </h2>
                    </div>
                    <div className="card-body">
                        <div className="form-group">
                            <label className="form-label">Daily Target Hours</label>
                            <input
                                type="number"
                                className="form-input"
                                min="1"
                                max="16"
                                value={settings.dailyTargetHours || 6}
                                onChange={(e) => setSettings({ ...settings, dailyTargetHours: parseInt(e.target.value) })}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Week Starts On</label>
                            <select
                                className="form-input form-select"
                                value={settings.weekStartsOn || 'monday'}
                                onChange={(e) => setSettings({ ...settings, weekStartsOn: e.target.value })}
                            >
                                <option value="monday">Monday</option>
                                <option value="sunday">Sunday</option>
                            </select>
                        </div>

                        <div className="form-group" style={{ marginTop: '20px' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                                <input
                                    type="checkbox"
                                    checked={settings.autoCarryOver || false}
                                    onChange={(e) => setSettings({ ...settings, autoCarryOver: e.target.checked })}
                                    style={{ width: '20px', height: '20px' }}
                                />
                                <span>Auto-carry incomplete tasks to next day</span>
                            </label>
                        </div>

                        <div className="form-group" style={{ marginTop: '12px' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                                <input
                                    type="checkbox"
                                    checked={settings.notifications || false}
                                    onChange={(e) => setSettings({ ...settings, notifications: e.target.checked })}
                                    style={{ width: '20px', height: '20px' }}
                                />
                                <span>Enable browser notifications</span>
                            </label>
                        </div>

                        <button className="btn btn-primary" style={{ marginTop: '24px' }} onClick={handleSaveSettings}>
                            <Save size={16} />
                            Save Preferences
                        </button>
                    </div>
                </div>
            )}

            {/* Data Tab */}
            {activeTab === 'data' && (
                <div>
                    <div className="card" style={{ marginBottom: '24px' }}>
                        <div className="card-header">
                            <h2 className="card-title">
                                <Download size={20} />
                                Export Data
                            </h2>
                        </div>
                        <div className="card-body">
                            <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>
                                Download all your data as a JSON file for backup or transfer.
                            </p>
                            <button className="btn btn-secondary" onClick={handleExport}>
                                <Download size={16} />
                                Export All Data
                            </button>
                        </div>
                    </div>

                    <div className="card" style={{ marginBottom: '24px' }}>
                        <div className="card-header">
                            <h2 className="card-title">
                                <Upload size={20} />
                                Import Data
                            </h2>
                        </div>
                        <div className="card-body">
                            <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>
                                Restore your data from a previously exported JSON file.
                            </p>
                            <input
                                type="file"
                                accept=".json"
                                onChange={handleImport}
                                style={{ display: 'none' }}
                                id="import-file"
                            />
                            <label htmlFor="import-file" className="btn btn-secondary" style={{ cursor: 'pointer' }}>
                                <Upload size={16} />
                                Import Data
                            </label>
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-header">
                            <h2 className="card-title" style={{ color: 'var(--color-danger)' }}>
                                <Trash2 size={20} />
                                Danger Zone
                            </h2>
                        </div>
                        <div className="card-body">
                            <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>
                                Reset all data and start fresh. This action cannot be undone!
                            </p>
                            <button
                                className="btn"
                                style={{
                                    background: 'rgba(239, 68, 68, 0.2)',
                                    color: 'var(--color-danger)',
                                    border: '1px solid var(--color-danger)'
                                }}
                                onClick={handleResetData}
                            >
                                <Trash2 size={16} />
                                Reset All Data
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default SettingsView;
