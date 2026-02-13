import { useState, useEffect } from 'react';
import { supabase } from '../services/supabaseClient';
import { safeQuery } from '../utils/safeQuery';
import { Loader2, Save, DollarSign, Settings } from 'lucide-react';

export default function AdminReferralsView() {
    const [settings, setSettings] = useState({
        general: {
            system_enabled: true,
            reward_amount: 50,
            currency: 'INR',
            min_withdrawal: 500,
            max_referrals_per_user: 100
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
            () => supabase.from('referral_settings').select('*'),
            { fallback: [], label: 'Fetch Referral Settings' }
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
            const { error } = await supabase.rpc('admin_update_referral_settings', {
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
                <Settings /> Referral System Configuration
            </h2>

            <div className="card p-6 border border-border/50 mb-6">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-semibold flex items-center gap-2">
                        <DollarSign size={20} /> General Settings
                    </h3>
                    <button
                        onClick={() => handleSave('general')}
                        disabled={saving}
                        className="btn btn-primary flex items-center gap-2"
                    >
                        {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
                        Save Changes
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="form-group">
                        <label className="label">System Enabled</label>
                        <div className="flex items-center gap-4 mt-2">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="radio"
                                    name="enabled"
                                    checked={settings.general?.system_enabled === true}
                                    onChange={() => handleChange('general', 'system_enabled', true)}
                                />
                                <span className="text-green-400">Active</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="radio"
                                    name="enabled"
                                    checked={settings.general?.system_enabled === false}
                                    onChange={() => handleChange('general', 'system_enabled', false)}
                                />
                                <span className="text-red-400">Disabled</span>
                            </label>
                        </div>
                        <p className="text-xs text-gray-400 mt-1">
                            Disabling stops new referral signups and rewards. Existing balances remain.
                        </p>
                    </div>

                    <div className="form-group">
                        <label className="label">Reward Amount</label>
                        <div className="flex items-center gap-2">
                            <span className="text-lg font-bold">₹</span>
                            <input
                                type="number"
                                className="input w-full"
                                value={settings.general?.reward_amount || 0}
                                onChange={e => handleChange('general', 'reward_amount', Number(e.target.value))}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="label">Min Withdrawal Limit (₹)</label>
                        <input
                            type="number"
                            className="input w-full"
                            value={settings.general?.min_withdrawal || 500}
                            onChange={e => handleChange('general', 'min_withdrawal', Number(e.target.value))}
                        />
                    </div>

                    <div className="form-group">
                        <label className="label">Max Referrals Per User</label>
                        <input
                            type="number"
                            className="input w-full"
                            value={settings.general?.max_referrals_per_user || 100}
                            onChange={e => handleChange('general', 'max_referrals_per_user', Number(e.target.value))}
                        />
                    </div>
                </div>
            </div>

            {/* Placeholder for Analytics / Fraud detection */}
            <div className="card p-6 border border-border/50 opacity-50 pointer-events-none">
                <h3 className="text-xl font-semibold mb-4">Fraud Detection Rules (Coming Soon)</h3>
                <p>Configure IP flagging, velocity checks, and device fingerprint thresholds.</p>
            </div>
        </div>
    );
}
