import { useState, useEffect } from 'react';
import { supabase } from '../services/supabaseClient';
import { safeQuery } from '../utils/safeQuery';
import { Loader2, Plus, Edit2, Trash2 } from 'lucide-react';

export default function AdminRoadmapsView() {
    const [roadmaps, setRoadmaps] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category_id: '',
        steps: '[]',
        is_active: true
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        const [rData, cData] = await Promise.all([
            safeQuery(() => supabase.from('roadmaps').select('*').order('created_at', { ascending: false }), { fallback: [], label: 'Fetch Roadmaps' }),
            safeQuery(() => supabase.from('categories_config').select('*'), { fallback: [], label: 'Fetch Categories' })
        ]);
        setRoadmaps(rData.data);
        setCategories(cData.data);
        setLoading(false);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            // Validate JSON
            let stepsJson;
            try {
                stepsJson = JSON.parse(formData.steps);
                if (!Array.isArray(stepsJson)) throw new Error("Steps must be a JSON array");
            } catch (err) {
                alert("Invalid JSON for steps: " + err.message);
                return;
            }

            const payload = { ...formData, steps: stepsJson };

            if (editingId) {
                const { error } = await supabase.from('roadmaps').update(payload).eq('id', editingId);
                if (error) throw error;
            } else {
                const { error } = await supabase.from('roadmaps').insert(payload);
                if (error) throw error;
            }
            setEditingId(null);
            resetForm();
            fetchData();
        } catch (err) {
            alert('Error saving: ' + err.message);
        }
    };

    const resetForm = () => {
        setFormData({
            title: '',
            description: '',
            category_id: categories.length > 0 ? categories[0].id : '',
            steps: '[]',
            is_active: true
        });
    };

    const handleEdit = (r) => {
        setEditingId(r.id);
        setFormData({
            title: r.title,
            description: r.description || '',
            category_id: r.category_id,
            steps: JSON.stringify(r.steps || [], null, 2),
            is_active: r.is_active
        });
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this roadmap?')) return;
        try {
            const { error } = await supabase.from('roadmaps').delete().eq('id', id);
            if (error) throw error;
            fetchData();
        } catch (err) {
            alert('Error deleting: ' + err.message);
        }
    };

    return (
        <div className="p-4">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">Manage Roadmaps</h2>
                <button onClick={() => { setEditingId('new'); resetForm(); }} className="btn btn-primary flex items-center gap-2">
                    <Plus size={16} /> Add Roadmap
                </button>
            </div>

            {editingId && (
                <div className="mb-6 card p-4 border border-primary/20">
                    <h3 className="font-bold mb-4">{editingId === 'new' ? 'New Roadmap' : 'Edit Roadmap'}</h3>
                    <form onSubmit={handleSave} className="grid gap-4">
                        <input className="input" placeholder="Title" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} required />
                        <textarea className="input" placeholder="Description" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />

                        <select className="input" value={formData.category_id} onChange={e => setFormData({ ...formData, category_id: e.target.value })} required>
                            <option value="">Select Category</option>
                            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>

                        <div>
                            <label className="label">Steps (JSON Array)</label>
                            <textarea
                                className="input w-full h-48 font-mono text-xs"
                                value={formData.steps}
                                onChange={e => setFormData({ ...formData, steps: e.target.value })}
                                placeholder='[{"id": "step-1", "title": "Intro", "resources": []}]'
                            />
                        </div>

                        <label className="flex items-center gap-2">
                            <input type="checkbox" checked={formData.is_active} onChange={e => setFormData({ ...formData, is_active: e.target.checked })} />
                            Is Active?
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
                    {roadmaps.map(r => (
                        <div key={r.id} className="card p-4 flex justify-between items-center">
                            <div>
                                <h4 className="font-bold">{r.title}</h4>
                                <p className="text-sm text-gray-400">{r.description}</p>
                                <span className="text-xs bg-white/10 px-2 py-1 rounded mt-1 inline-block">
                                    Category: {categories.find(c => c.id === r.category_id)?.name || r.category_id}
                                </span>
                            </div>
                            <div className="flex gap-2">
                                <button onClick={() => handleEdit(r)} className="p-2 hover:text-primary"><Edit2 size={18} /></button>
                                <button onClick={() => handleDelete(r.id)} className="p-2 hover:text-red-500"><Trash2 size={18} /></button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
