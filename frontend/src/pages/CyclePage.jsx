import { useEffect, useState } from 'react';
import { getCycles, createCycle, updateCycle, deleteCycle } from '../services';
import Spinner from '../components/Spinner';
import Disclaimer from '../components/Disclaimer';
import toast from 'react-hot-toast';
import { Trash2, Pencil, Plus, X } from 'lucide-react';

const SYMPTOMS = ['cramps', 'headache', 'acne', 'bloating', 'nausea', 'fatigue'];
const FLOW_OPTIONS = ['light', 'medium', 'heavy'];

const defaultForm = {
  startDate: '',
  endDate: '',
  flow: 'medium',
  symptoms: [],
  painLevel: 5,
  notes: '',
};

const CyclePage = () => {
  const [cycles, setCycles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(defaultForm);

  const load = async () => {
    try {
      const res = await getCycles();
      setCycles(res.data.cycles);
    } catch {
      toast.error('Failed to load cycles');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const toggleSymptom = (s) =>
    setForm((f) => ({
      ...f,
      symptoms: f.symptoms.includes(s) ? f.symptoms.filter((x) => x !== s) : [...f.symptoms, s],
    }));

  const openEdit = (cycle) => {
    setEditId(cycle._id);
    setForm({
      startDate: cycle.startDate?.slice(0, 10) || '',
      endDate: cycle.endDate?.slice(0, 10) || '',
      flow: cycle.flow || 'medium',
      symptoms: cycle.symptoms || [],
      painLevel: cycle.painLevel || 5,
      notes: cycle.notes || '',
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setForm(defaultForm);
    setEditId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.startDate) return toast.error('Start date is required');
    setSubmitting(true);
    try {
      const payload = { ...form, painLevel: Number(form.painLevel) };
      if (!payload.endDate) delete payload.endDate;
      if (editId) {
        await updateCycle(editId, payload);
        toast.success('Cycle updated!');
      } else {
        await createCycle(payload);
        toast.success('Cycle logged!');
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
    if (!confirm('Delete this cycle entry?')) return;
    try {
      await deleteCycle(id);
      toast.success('Cycle deleted');
      setCycles((c) => c.filter((x) => x._id !== id));
    } catch {
      toast.error('Delete failed');
    }
  };

  const flowColor = { light: 'bg-pink-100 text-pink-600', medium: 'bg-rose-100 text-rose-600', heavy: 'bg-red-100 text-red-700' };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Period Tracker</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Log and manage your cycle entries</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-sm"
        >
          <Plus size={16} /> Add Cycle
        </button>
      </div>

      <Disclaimer />

      {/* Form modal */}
      {showForm && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-gray-900 dark:text-white">
              {editId ? 'Edit Cycle' : 'Log New Cycle'}
            </h2>
            <button onClick={resetForm} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Start Date <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  name="startDate"
                  value={form.startDate}
                  onChange={handleChange}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">End Date</label>
                <input
                  type="date"
                  name="endDate"
                  value={form.endDate}
                  onChange={handleChange}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-400"
                />
              </div>
            </div>

            {/* Flow level */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Flow Level</label>
              <div className="flex gap-3">
                {FLOW_OPTIONS.map((f) => (
                  <button
                    type="button"
                    key={f}
                    onClick={() => setForm((prev) => ({ ...prev, flow: f }))}
                    className={`flex-1 py-2 rounded-xl text-sm font-medium capitalize border transition-colors ${
                      form.flow === f
                        ? 'bg-rose-500 text-white border-rose-500'
                        : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-rose-300'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {/* Pain level */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Pain Level: <span className="text-rose-500 font-bold">{form.painLevel}/10</span>
              </label>
              <input
                type="range"
                name="painLevel"
                min="1"
                max="10"
                value={form.painLevel}
                onChange={handleChange}
                className="w-full accent-rose-500"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>1 (Mild)</span>
                <span>10 (Severe)</span>
              </div>
            </div>

            {/* Symptoms */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Symptoms</label>
              <div className="flex flex-wrap gap-2">
                {SYMPTOMS.map((s) => (
                  <button
                    type="button"
                    key={s}
                    onClick={() => toggleSymptom(s)}
                    className={`px-3 py-1.5 rounded-full text-sm capitalize transition-colors border ${
                      form.symptoms.includes(s)
                        ? 'bg-rose-500 text-white border-rose-500'
                        : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-rose-300'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Notes</label>
              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                placeholder="Any additional notes..."
                rows={3}
                maxLength={500}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-400 resize-none"
              />
            </div>

            <div className="flex gap-3 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 bg-rose-500 hover:bg-rose-600 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                {submitting ? <Spinner size="sm" /> : editId ? 'Update Cycle' : 'Save Cycle'}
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

      {/* Cycle list */}
      {loading ? (
        <div className="flex justify-center py-12"><Spinner size="lg" /></div>
      ) : cycles.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800">

          <p className="text-gray-500 dark:text-gray-400">No cycle entries yet. Add your first one above!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {cycles.map((cycle) => (
            <div
              key={cycle._id}
              className="bg-white dark:bg-gray-900 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-800"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {new Date(cycle.startDate).toLocaleDateString('en-US', {
                        month: 'long', day: 'numeric', year: 'numeric',
                      })}
                    </p>
                    {cycle.cycleLength && (
                      <span className="text-xs bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 px-2 py-0.5 rounded-full">
                        {cycle.cycleLength} days
                      </span>
                    )}
                    <span className={`text-xs px-2 py-0.5 rounded-full capitalize font-medium ${flowColor[cycle.flow] || 'bg-gray-100 text-gray-600'}`}>
                      {cycle.flow}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Pain: {cycle.painLevel}/10
                    {cycle.endDate && ` · Ends: ${new Date(cycle.endDate).toLocaleDateString()}`}
                  </p>
                  {cycle.symptoms?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {cycle.symptoms.map((s) => (
                        <span key={s} className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-2 py-0.5 rounded-full capitalize">
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                  {cycle.notes && (
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 italic">"{cycle.notes}"</p>
                  )}
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => openEdit(cycle)}
                    className="p-2 rounded-lg text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(cycle._id)}
                    className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CyclePage;
