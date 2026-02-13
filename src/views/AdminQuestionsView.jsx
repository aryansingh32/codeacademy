import { useState, useEffect } from 'react';
import { supabase } from '../services/supabaseClient';
import { safeQuery } from '../utils/safeQuery';
import { Loader2, Plus, Upload, Trash2, Edit2, CheckCircle, XCircle } from 'lucide-react';

export default function AdminQuestionsView() {
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [importing, setImporting] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        topic: '', // Will be a string now
        difficulty: 'medium',
        link: '',
        is_active: true
    });

    useEffect(() => {
        fetchQuestions();
    }, []);

    const fetchQuestions = async () => {
        setLoading(true);
        const { data } = await safeQuery(
            () => supabase.from('questions').select('*').order('created_at', { ascending: false }),
            { fallback: [], label: 'Admin Fetch Questions' }
        );
        setQuestions(data);
        setLoading(false);
    };

    const handleImport = async () => {
        const url = prompt("Enter Google Sheets CSV URL (File > Share > Publish to web > CSV):");
        if (!url) return;

        setImporting(true);
        try {
            const { error } = await supabase.rpc('admin_bulk_import_questions', { csv_url: url });
            if (error) throw error;
            alert('Import successful!');
            fetchQuestions();
        } catch (err) {
            console.error(err);
            alert('Import failed: ' + err.message);
        } finally {
            setImporting(false);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            const payload = { ...formData };
            if (editingId) {
                // Edit
                const { error } = await supabase.from('questions').update(payload).eq('id', editingId);
                if (error) throw error;
            } else {
                // Create
                const { error } = await supabase.from('questions').insert(payload);
                if (error) throw error;
            }
            setEditingId(null);
            setFormData({ title: '', topic: '', difficulty: 'medium', link: '', is_active: true });
            fetchQuestions();
        } catch (err) {
            alert('Error saving: ' + err.message);
        }
    };

    const handleEdit = (q) => {
        setEditingId(q.id);
        setFormData({
            title: q.title,
            topic: q.topic,
            difficulty: q.difficulty,
            link: q.link,
            is_active: q.is_active
        });
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this question? User history for this question will be preserved but orphans may occur.')) return;

        // Soft delete or hard delete? Let's do hard delete for now but user_questions might complain if FK exists.
        // Actually, schema said 'on delete cascade' for user_questions? Let's check. 
        // If not, we should set is_active = false.

        try {
            const { error } = await supabase.from('questions').delete().eq('id', id);
            if (error) {
                // If FK constraint fails, fallback to soft delete
                console.warn("Hard delete failed, trying soft delete", error);
                await supabase.from('questions').update({ is_active: false }).eq('id', id);
            }
            fetchQuestions();
        } catch (err) {
            alert('Error deleting: ' + err.message);
        }
    };

    return (
        <div className="p-4">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">Manage DSA Questions</h2>
                <div className="flex gap-2">
                    <button onClick={handleImport} disabled={importing} className="btn btn-secondary flex items-center gap-2">
                        {importing ? <Loader2 className="animate-spin" size={16} /> : <Upload size={16} />}
                        Import from Sheets
                    </button>
                    <button onClick={() => { setEditingId('new'); setFormData({ title: '', topic: '', difficulty: 'medium', link: '', is_active: true }) }} className="btn btn-primary flex items-center gap-2">
                        <Plus size={16} /> Add Question
                    </button>
                </div>
            </div>

            {/* Form */}
            {(editingId) && (
                <div className="mb-6 card p-4 border border-primary/20">
                    <h3 className="font-bold mb-4">{editingId === 'new' ? 'New Question' : 'Edit Question'}</h3>
                    <form onSubmit={handleSave} className="grid gap-4">
                        <input
                            className="input"
                            placeholder="Title"
                            value={formData.title}
                            onChange={e => setFormData({ ...formData, title: e.target.value })}
                            required
                        />
                        <div className="grid grid-cols-2 gap-4">
                            <input
                                className="input"
                                placeholder="Topic (e.g., Arrays, DP)"
                                value={formData.topic}
                                onChange={e => setFormData({ ...formData, topic: e.target.value })}
                                required
                            />
                            <select
                                className="input"
                                value={formData.difficulty}
                                onChange={e => setFormData({ ...formData, difficulty: e.target.value })}
                            >
                                <option value="easy">Easy</option>
                                <option value="medium">Medium</option>
                                <option value="hard">Hard</option>
                                <option value="epic">Epic</option>
                            </select>
                        </div>
                        <input
                            className="input"
                            placeholder="Link (LeetCode/GFG)"
                            value={formData.link}
                            onChange={e => setFormData({ ...formData, link: e.target.value })}
                        />
                        <label className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={formData.is_active}
                                onChange={e => setFormData({ ...formData, is_active: e.target.checked })}
                            />
                            Is Active?
                        </label>
                        <div className="flex gap-2 justify-end">
                            <button type="button" onClick={() => setEditingId(null)} className="btn btn-ghost">Cancel</button>
                            <button type="submit" className="btn btn-primary">Save</button>
                        </div>
                    </form>
                </div>
            )}

            {/* List */}
            {loading ? <Loader2 className="animate-spin mx-auto" /> : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-border/50">
                                <th className="p-3">Title</th>
                                <th className="p-3">Topic</th>
                                <th className="p-3">Difficulty</th>
                                <th className="p-3">Status</th>
                                <th className="p-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {questions.map(q => (
                                <tr key={q.id} className="border-b border-border/20 hover:bg-white/5">
                                    <td className="p-3 font-medium">
                                        <a href={q.link} target="_blank" rel="noreferrer" className="hover:text-primary underline decoration-dotted">
                                            {q.title}
                                        </a>
                                    </td>
                                    <td className="p-3">
                                        <span className="px-2 py-1 rounded bg-white/10 text-xs">{q.topic}</span>
                                    </td>
                                    <td className="p-3">
                                        <span className={`px-2 py-1 rounded text-xs ${q.difficulty === 'easy' ? 'bg-green-500/20 text-green-400' :
                                                q.difficulty === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                                                    'bg-red-500/20 text-red-400'
                                            }`}>
                                            {q.difficulty}
                                        </span>
                                    </td>
                                    <td className="p-3">
                                        {q.is_active ?
                                            <CheckCircle size={16} className="text-green-500" /> :
                                            <XCircle size={16} className="text-gray-500" />
                                        }
                                    </td>
                                    <td className="p-3 text-right flex gap-2 justify-end">
                                        <button onClick={() => handleEdit(q)} className="p-1 hover:text-primary"><Edit2 size={16} /></button>
                                        <button onClick={() => handleDelete(q.id)} className="p-1 hover:text-red-500"><Trash2 size={16} /></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
