import { useState, useEffect } from 'react';
import { supabase } from '../services/supabaseClient';
import { safeQuery } from '../utils/safeQuery';
import { Loader2, Plus, Edit2, Trash2, CheckCircle, XCircle } from 'lucide-react';

export default function AdminPricingView() {
    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        price: 0,
        duration_days: 30,
        features: '[]',
        plan_type: 'subscription',
        description: '',
        sort_order: 1,
        is_active: true
    });

    useEffect(() => {
        fetchPlans();
    }, []);

    const fetchPlans = async () => {
        setLoading(true);
        const { data } = await safeQuery(
            () => supabase.from('pricing_plans').select('*').order('sort_order', { ascending: true }),
            { fallback: [], label: 'Fetch Pricing Plans' }
        );
        setPlans(data);
        setLoading(false);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            // Validate JSON features
            let featuresJson;
            try {
                featuresJson = JSON.parse(formData.features);
                if (!Array.isArray(featuresJson)) throw new Error("Features must be a JSON array");
            } catch (err) {
                alert("Invalid JSON for features: " + err.message);
                return;
            }

            const payload = {
                ...formData,
                features: featuresJson
            };

            if (editingId) {
                const { error } = await supabase.from('pricing_plans').update(payload).eq('id', editingId);
                if (error) throw error;
            } else {
                const { error } = await supabase.from('pricing_plans').insert(payload);
                if (error) throw error;
            }
            setEditingId(null);
            resetForm();
            fetchPlans();
        } catch (err) {
            alert('Error saving plan: ' + err.message);
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            price: 0,
            duration_days: 30,
            features: '[]',
            plan_type: 'subscription',
            description: '',
            sort_order: 1,
            is_active: true
        });
    };

    const handleEdit = (plan) => {
        setEditingId(plan.id);
        setFormData({
            name: plan.name,
            price: plan.price,
            duration_days: plan.duration_days,
            features: JSON.stringify(plan.features || [], null, 2),
            plan_type: plan.plan_type,
            description: plan.description || '',
            sort_order: plan.sort_order,
            is_active: plan.is_active
        });
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this plan?')) return;
        try {
            const { error } = await supabase.from('pricing_plans').delete().eq('id', id);
            if (error) throw error;
            fetchPlans();
        } catch (err) {
            alert('Error deleting: ' + err.message);
        }
    };

    return (
        <div className="p-4">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">Manage Pricing Plans</h2>
                <button
                    onClick={() => { setEditingId('new'); resetForm(); }}
                    className="btn btn-primary flex items-center gap-2"
                >
                    <Plus size={16} /> Add Plan
                </button>
            </div>

            {/* Form */}
            {editingId && (
                <div className="mb-6 card p-4 border border-primary/20">
                    <h3 className="font-bold mb-4">{editingId === 'new' ? 'New Plan' : 'Edit Plan'}</h3>
                    <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input className="input" placeholder="Plan Name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                        <div className="flex gap-2">
                            <span className="flex items-center px-3 bg-white/5 border border-white/10 rounded-l">₹</span>
                            <input type="number" className="input rounded-l-none" placeholder="Price (paise)" value={formData.price} onChange={e => setFormData({ ...formData, price: Number(e.target.value) })} required />
                        </div>
                        <div className="flex gap-2">
                            <input type="number" className="input" placeholder="Duration (Days)" value={formData.duration_days} onChange={e => setFormData({ ...formData, duration_days: Number(e.target.value) })} required />
                            <select className="input" value={formData.plan_type} onChange={e => setFormData({ ...formData, plan_type: e.target.value })}>
                                <option value="subscription">Subscription</option>
                                <option value="one_time">One Time</option>
                            </select>
                        </div>
                        <input type="number" className="input" placeholder="Sort Order" value={formData.sort_order} onChange={e => setFormData({ ...formData, sort_order: Number(e.target.value) })} />

                        <div className="col-span-1 md:col-span-2">
                            <label className="label">Description</label>
                            <input className="input w-full" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
                        </div>

                        <div className="col-span-1 md:col-span-2">
                            <label className="label">Features (JSON Array)</label>
                            <textarea
                                className="input w-full h-32 font-mono text-xs"
                                value={formData.features}
                                onChange={e => setFormData({ ...formData, features: e.target.value })}
                                placeholder='["Feature 1", "Feature 2"]'
                            />
                        </div>

                        <div className="col-span-1 md:col-span-2 flex items-center gap-4">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" checked={formData.is_active} onChange={e => setFormData({ ...formData, is_active: e.target.checked })} />
                                Is Active?
                            </label>
                            <div className="flex-1 flex justify-end gap-2">
                                <button type="button" onClick={() => setEditingId(null)} className="btn btn-ghost">Cancel</button>
                                <button type="submit" className="btn btn-primary">Save Plan</button>
                            </div>
                        </div>
                    </form>
                </div>
            )}

            {/* List */}
            {loading ? <Loader2 className="animate-spin mx-auto" /> : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {plans.map(plan => (
                        <div key={plan.id} className={`card p-6 border ${plan.is_active ? 'border-border/50' : 'border-red-500/30'}`}>
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-lg font-bold">{plan.name}</h3>
                                    <p className="text-2xl font-bold text-green-400">₹{(plan.price / 100).toFixed(2)}</p>
                                    <p className="text-xs text-gray-400">{plan.duration_days} days • {plan.plan_type}</p>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => handleEdit(plan)} className="p-1 hover:text-primary"><Edit2 size={16} /></button>
                                    <button onClick={() => handleDelete(plan.id)} className="p-1 hover:text-red-500"><Trash2 size={16} /></button>
                                </div>
                            </div>
                            <div className="mb-4">
                                <p className="text-sm text-gray-300 mb-2">{plan.description}</p>
                                <ul className="text-xs space-y-1 text-gray-400">
                                    {plan.features?.map((f, i) => <li key={i}>• {f}</li>)}
                                </ul>
                            </div>
                            <div className="mt-auto flex justify-between items-center text-xs text-gray-500">
                                <span>Order: {plan.sort_order}</span>
                                {plan.is_active ? <span className="text-green-500 flex items-center gap-1"><CheckCircle size={12} /> Active</span> : <span className="text-red-500 flex items-center gap-1"><XCircle size={12} /> Inactive</span>}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
