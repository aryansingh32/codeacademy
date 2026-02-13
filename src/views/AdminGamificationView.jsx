import { useState, useEffect } from 'react';
import { supabase } from '../services/supabaseClient';
import { safeQuery } from '../utils/safeQuery';
import { Loader2, Save, Trophy, Zap, TrendingUp } from 'lucide-react';

export default function AdminGamificationView() {
    const [settings, setSettings] = useState({
        xp_rules: {
            easy: 10, medium: 25, hard: 50, epic: 100,
            streak_bonus: 15, referral_bonus: 50,
            project_step: 20, profile_completion: 50
        },
        streak_rules: {
            reset_hour_utc: 0,
            freeze_cost: 500,
            can_buy_freeze: true
        },
        level_formula: {
            base: 100,
            exponent: 0.5
        }
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        setLoading(true);
        const { data } = await safeQuery(
            () => supabase.from('gamification_settings').select('*'),
            { fallback: [], label: 'Fetch Gamification Settings' }
        );

        if (data && data.length > 0) {
            const newSettings = {};
            data.forEach(item => {
                newSettings[item.setting_key] = item.value;
            });
            setSettings(prev => ({ ...prev, ...newSettings }));
        }
        setLoading(false);
    };

    const handleSave = async (section) => {
        setSaving(true);
        try {
            const { error } = await supabase.rpc('admin_update_gamification', {
                setting_key_param: section,
                new_value: settings[section]
            });

            if (error) throw error;
            alert('Settings saved!');
        } catch (err) {
            console.error(err);
            alert('Error saving settings: ' + err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleChange = (section, key, value) => {
        setSettings(prev => ({
            ...prev,
            [section]: {
                ...prev[section],
                [key]: value
            }
        }));
    };

    if (loading) return <Loader2 className="animate-spin mx-auto mt-10" />;

    return (
        <div className="p-4 max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <Trophy className="text-yellow-500" /> Gamification Settings
            </h2>

            {/* XP Rules */}
            <div className="card p-6 border border-border/50 mb-6">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-semibold flex items-center gap-2">
                        <Zap size={20} className="text-yellow-400" /> XP Rewards
                    </h3>
                    <button onClick={() => handleSave('xp_rules')} disabled={saving} className="btn btn-primary flex items-center gap-2">
                        {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />} Save
                    </button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {Object.keys(settings.xp_rules).map(key => (
                        <div key={key} className="form-group">
                            <label className="label capitalize">{key.replace(/_/g, ' ')}</label>
                            <input
                                type="number"
                                className="input w-full"
                                value={settings.xp_rules[key]}
                                onChange={e => handleChange('xp_rules', key, Number(e.target.value))}
                            />
                        </div>
                    ))}
                </div>
            </div>

            {/* Streak Rules */}
            <div className="card p-6 border border-border/50 mb-6">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-semibold flex items-center gap-2">
                        <TrendingUp size={20} className="text-orange-400" /> Streak Configuration
                    </h3>
                    <button onClick={() => handleSave('streak_rules')} disabled={saving} className="btn btn-primary flex items-center gap-2">
                        {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />} Save
                    </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="form-group">
                        <label className="label">Freeze Cost (Coins)</label>
                        <input
                            type="number"
                            className="input w-full"
                            value={settings.streak_rules.freeze_cost}
                            onChange={e => handleChange('streak_rules', 'freeze_cost', Number(e.target.value))}
                        />
                    </div>
                    <div className="form-group">
                        <label className="label">Reset Hour (UTC)</label>
                        <input
                            type="number"
                            className="input w-full"
                            value={settings.streak_rules.reset_hour_utc}
                            onChange={e => handleChange('streak_rules', 'reset_hour_utc', Number(e.target.value))}
                        />
                    </div>
                    <div className="form-group flex items-center gap-2 mt-4">
                        <input
                            type="checkbox"
                            className="w-5 h-5 rounded border-gray-600 bg-gray-700 text-primary focus:ring-primary"
                            checked={settings.streak_rules.can_buy_freeze}
                            onChange={e => handleChange('streak_rules', 'can_buy_freeze', e.target.checked)}
                        />
                        <label>Allow buying streak freeze</label>
                    </div>
                </div>
            </div>

            {/* Level Formula */}
            <div className="card p-6 border border-border/50">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-semibold flex items-center gap-2">
                        <TrendingUp size={20} className="text-blue-400" /> Leveling Formula
                    </h3>
                    <button onClick={() => handleSave('level_formula')} disabled={saving} className="btn btn-primary flex items-center gap-2">
                        {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />} Save
                    </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="form-group">
                        <label className="label">Base XP</label>
                        <input
                            type="number"
                            className="input w-full"
                            value={settings.level_formula.base}
                            onChange={e => handleChange('level_formula', 'base', Number(e.target.value))}
                        />
                    </div>
                    <div className="form-group">
                        <label className="label">Exponent</label>
                        <input
                            type="number"
                            step="0.1"
                            className="input w-full"
                            value={settings.level_formula.exponent}
                            onChange={e => handleChange('level_formula', 'exponent', Number(e.target.value))}
                        />
                    </div>
                </div>
                <p className="text-xs text-gray-400 mt-2">
                    Start of Level L = Base * (L ^ Exponent)
                </p>
            </div>
        </div>
    );
}
