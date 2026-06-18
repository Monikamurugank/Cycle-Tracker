import { useEffect, useState } from 'react';
import { getMoods, createMood, updateMood, deleteMood } from '../services';
import Spinner from '../components/Spinner';
import toast from 'react-hot-toast';
import { Trash2, Pencil, Plus, X } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';

const MOODS = [
  { value: 'happy', color: '#f59e0b' },
  { value: 'sad', color: '#60a5fa' },
  { value: 'angry', color: '#ef4444' },
  { value: 'excited', color: '#a78bfa' },
  { value: 'anxious', color: '#fb923c' },
  { value: 'tired', color: '#94a3b8' },
];

const moodMap = Object.fromEntries(MOODS.map((m) => [m.value, m]));

const defaultForm = { mood: '', journal: '', date: new Date().toISOString().slice(0, 10) };

const MoodPage = () => {
  const [moods, setMoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(defaultForm);

  const load = async () => {
    try {
      const res = await getMoods();
      setMoods(res.data);
    } catch {
      toast.error('Failed to load mood entries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const resetForm = () => { setForm(defaultForm); setEditId(null); setShowForm(false); };

  const openEdit = (entry) => {
    setEditId(entry._id);
    setForm({ mood: entry.mood, journal: entry.journal || '', date: entry.date?.slice(0, 10) || '' });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.mood) return toast.error('Please select a mood');
    setSubmitting(true);
    try {
      if (editId) {
        await updateMood(editId, form);
        toast.success('Mood updated!');
      } else {
        await createMood(form);
        toast.success('Mood logged!');
      }
      await load();
      resetForm();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this mood entry?')) return;
    try {
      await deleteMood(id);
      toast.success('Entry deleted');
      setMoods((m) => m.filter((x) => x._id !== id));
    } catch {
      toast.error('Delete failed');
    }
  };

  // Build chart data — count each mood
  const chartData = MOODS.map((m) => ({
    mood: m.value,
    count: moods.filter((x) => x.mood === m.value).length,
    color: m.color,
  })).filter((d) => d.count > 0);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Mood Board</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Track your emotional wellbeing</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-sm"
        >
          <Plus size={16} /> Log Mood
        </button>
      </div>

      {/* Mood trend chart */}
      {chartData.length > 0 && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Mood Trends</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <XAxis dataKey="mood" tick={{ fontSize: 12, fill: '#9ca3af' }} />
              <YAxis tick={{ fontSize: 12, fill: '#9ca3af' }} allowDecimals={false} />
              <Tooltip
                contentStyle={{ background: '#1f2937', border: 'none', borderRadius: '8px', color: '#f9fafb' }}
              />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {chartData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Log form */}
      {showForm && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-gray-900 dark:text-white">{editId ? 'Edit Entry' : 'Log Mood'}</h2>
            <button onClick={resetForm} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Mood picker */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                How are you feeling? <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {MOODS.map((m) => (
                  <button
                    type="button"
                    key={m.value}
                    onClick={() => setForm((f) => ({ ...f, mood: m.value }))}
                    className={`flex flex-col items-center py-3 rounded-xl border-2 transition-all ${
                      form.mood === m.value
                        ? 'border-rose-400 bg-rose-50 dark:bg-rose-900/20 scale-105'
                        : 'border-gray-200 dark:border-gray-700 hover:border-rose-200'
                    }`}
                  >
                    <span className="text-xs text-gray-600 dark:text-gray-400 capitalize font-medium">{m.value}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-400"
              />
            </div>

            {/* Journal */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Journal Entry</label>
              <textarea
                value={form.journal}
                onChange={(e) => setForm((f) => ({ ...f, journal: e.target.value }))}
                placeholder="Write about how you're feeling today..."
                rows={4}
                maxLength={1000}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-400 resize-none"
              />
              <p className="text-xs text-gray-400 text-right mt-1">{form.journal.length}/1000</p>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 bg-rose-500 hover:bg-rose-600 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                {submitting ? <Spinner size="sm" /> : editId ? 'Update' : 'Save Entry'}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="px-5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Mood history */}
      {loading ? (
        <div className="flex justify-center py-12"><Spinner size="lg" /></div>
      ) : moods.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800">
          <p className="text-gray-500 dark:text-gray-400">No mood entries yet. Log how you're feeling!</p>
        </div>
      ) : (
        <div className="space-y-3">
          <h2 className="font-semibold text-gray-900 dark:text-white">Mood History</h2>
          {moods.map((entry) => {
            const m = moodMap[entry.mood];
            return (
              <div
                key={entry._id}
                className="bg-white dark:bg-gray-900 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-800"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div
                      className="w-3 h-3 rounded-full mt-1.5 shrink-0"
                      style={{ backgroundColor: m?.color }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-900 dark:text-white capitalize">{entry.mood}</span>
                        <span className="text-xs text-gray-400">
                          {new Date(entry.date).toLocaleDateString('en-US', {
                            month: 'short', day: 'numeric', year: 'numeric',
                          })}
                        </span>
                      </div>
                      {entry.journal && (
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">{entry.journal}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => openEdit(entry)}
                      className="p-2 rounded-lg text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(entry._id)}
                      className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MoodPage;
