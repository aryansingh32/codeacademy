import { useState, useEffect } from 'react';
import { supabase } from '../services/supabaseClient';
import { safeQuery } from '../utils/safeQuery';
import { Loader2, ToggleLeft, ToggleRight, Plus, Save } from 'lucide-react';

export default function AdminFeaturesView() {
    const [features, setFeatures] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({
        flag_key: '',
        enabled: false,
        metadata: '{}',
        description: ''
    });

    useEffect(() => {
        fetchFeatures();
    }, []);

    const fetchFeatures = async () => {
        setLoading(true);
        const { data } = await safeQuery(
            () => supabase.from('feature_flags').select('*').order('flag_key'),
            { fallback: [], label: 'Fetch Feature Flags' }
        );
        setFeatures(data);
        setLoading(false);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            // Validate JSON
            let metaJson;
            try {
                metaJson = JSON.parse(formData.metadata);
            } catch (err) {
                alert("Invalid JSON for metadata: " + err.message);
                return;
            }

            const payload = {
                flag_key: formData.flag_key, // Key is PK, so insert only or update enabled
                enabled: formData.enabled,
                metadata: metaJson,
                description: formData.description
            };

            if (editingId === 'new') {
                const { error } = await supabase.from('feature_flags').insert(payload);
                if (error) throw error;
            } else {
                // Update
                const { error } = await supabase.from('feature_flags').update({
                    enabled: formData.enabled,
                    metadata: metaJson,
                    description: formData.description
                }).eq('flag_key', editingId);
                if (error) throw error;
            }

            setEditingId(null);
            fetchFeatures();
        } catch (err) {
            alert('Error saving: ' + err.message);
        }
    };

    const handleToggle = async (flag) => {
        try {
            const { error } = await supabase.from('feature_flags').update({ enabled: !flag.enabled }).eq('flag_key', flag.flag_key);
            if (error) throw error;
            fetchFeatures();
        } catch (err) {
            alert('Error toggling: ' + err.message);
        }
    };

    const handleEdit = (f) => {
        setEditingId(f.flag_key);
        setFormData({
            flag_key: f.flag_key,
            enabled: f.enabled,
            metadata: JSON.stringify(f.metadata || {}, null, 2),
            description: f.description || ''
        });
    };

    return (
        <div className="p-4">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">Feature Flags</h2>
                <button onClick={() => {
                    setEditingId('new');
                    setFormData({ flag_key: '', enabled: false, metadata: '{}', description: '' });
                }} className="btn btn-primary flex items-center gap-2">
                    <Plus size={16} /> Add Flag
                </button>
            </div>

            {editingId && (
                <div className="mb-6 card p-4 border border-primary/20">
                    <h3 className="font-bold mb-4">{editingId === 'new' ? 'New Flag' : 'Edit ' + editingId}</h3>
                    <form onSubmit={handleSave} className="grid gap-4">
                        <input
                            className="input"
                            placeholder="Flag Key (e.g. 'maintenance_mode')"
                            value={formData.flag_key}
                            onChange={e => setFormData({ ...formData, flag_key: e.target.value })}
                            disabled={editingId !== 'new'}
                            required
                        />
                        <input className="input" placeholder="Description" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />

                        <div>
                            <label className="label">Metadata (JSON)</label>
                            <textarea
                                className="input w-full h-24 font-mono text-xs"
                                value={formData.metadata}
                                onChange={e => setFormData({ ...formData, metadata: e.target.value })}
                            />
                        </div>

                        <label className="flex items-center gap-2">
                            <input type="checkbox" checked={formData.enabled} onChange={e => setFormData({ ...formData, enabled: e.target.checked })} />
                            Enabled
                        </label>

                        <div className="flex gap-2 justify-end">
                            <button type="button" onClick={() => setEditingId(null)} className="btn btn-ghost">Cancel</button>
                            <button type="submit" className="btn btn-primary">Save</button>
                        </div>
                    </form>
                </div>
            )}

            {loading ? <Loader2 className="animate-spin mx-auto" /> : (
                <div className="grid gap-4">
                    {features.map(f => (
                        <div key={f.flag_key} className={`card p-4 flex justify-between items-center border ${f.enabled ? 'border-green-500/30' : 'border-gray-500/30'}`}>
                            <div>
                                <h4 className="font-bold flex items-center gap-2">
                                    {f.flag_key}
                                    {f.enabled ? <span className="text-xs bg-green-500/20 text-green-400 px-2 rounded">ON</span> : <span className="text-xs bg-gray-500/20 text-gray-400 px-2 rounded">OFF</span>}
                                </h4>
                                <p className="text-sm text-gray-400">{f.description}</p>
                            </div>
                            <div className="flex items-center gap-4">
                                <button onClick={() => handleToggle(f)} className={`p-2 ${f.enabled ? 'text-green-400' : 'text-gray-500'}`}>
                                    {f.enabled ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
                                </button>
                                <button onClick={() => handleEdit(f)} className="btn btn-sm btn-ghost">Edit</button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
