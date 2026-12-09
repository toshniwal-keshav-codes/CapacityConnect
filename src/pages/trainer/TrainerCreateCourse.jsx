import React, { useState } from 'react';
import { Plus, Trash2, Send, Save } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { COURSE_CATEGORIES } from '../../data/seedData';

const THUMB_THEMES = ['weather', 'satellite', 'climate', 'python', 'atmosphere', 'disaster'];

export default function TrainerCreateCourse({ onCreated }) {
  const { currentUser, createCourse } = useData();
  const toast = useToast();

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: COURSE_CATEGORIES[0],
    duration: '4 Weeks',
    thumbnail: 'weather',
    prerequisites: 'None',
  });
  const [objectives, setObjectives] = useState(['']);

  const handleAddObjective = () => setObjectives((prev) => [...prev, '']);
  const handleRemoveObjective = (idx) =>
    setObjectives((prev) => prev.filter((_, i) => i !== idx));

  const submitCourse = (status) => {
    if (!form.title.trim() || !form.description.trim()) {
      toast.error('Please enter a course title and description.');
      return;
    }
    const cleanObjectives = objectives.map((o) => o.trim()).filter(Boolean);
    createCourse({
      ...form,
      trainerId: currentUser.id,
      status,
      learningObjectives: cleanObjectives,
    });
    toast.success(
      status === 'Published'
        ? `Course "${form.title}" published! Now visible to Trainees and Admin.`
        : `Course "${form.title}" saved as Draft.`
    );
    setForm({
      title: '',
      description: '',
      category: COURSE_CATEGORIES[0],
      duration: '4 Weeks',
      thumbnail: 'weather',
      prerequisites: 'None',
    });
    setObjectives(['']);
    if (onCreated) onCreated();
  };

  return (
    <div className="max-w-3xl bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
      <div className="border-b border-slate-100 pb-4">
        <h2 className="text-lg font-bold text-navy">Create New Training Course</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Published courses immediately become available for Trainee enrollment and Admin oversight.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitCourse('Published');
        }}
        className="mt-6 space-y-5"
      >
        <div>
          <label className="block text-xs font-semibold text-navy mb-1.5">Course Title *</label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g., Doppler Weather Radar Interpretation"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-burnt/40 focus:border-burnt"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-navy mb-1.5">Description *</label>
          <textarea
            rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Outline the scope, practical skills, and target audience..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-burnt/40 focus:border-burnt"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-navy mb-1.5">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            >
              {COURSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy mb-1.5">Duration</label>
            <input
              type="text"
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
              placeholder="e.g., 5 Weeks"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-navy mb-1.5">
            Course Thumbnail Theme (or Image URL)
          </label>
          <div className="flex flex-wrap gap-2 mb-2">
            {THUMB_THEMES.map((theme) => (
              <button
                key={theme}
                type="button"
                onClick={() => setForm({ ...form, thumbnail: theme })}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize border ${
                  form.thumbnail === theme
                    ? 'bg-navy text-white border-navy'
                    : 'bg-slate-50 text-slate-600 border-slate-200'
                }`}
              >
                {theme}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={form.thumbnail}
            onChange={(e) => setForm({ ...form, thumbnail: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-navy">Learning Objectives</label>
            <button
              type="button"
              onClick={handleAddObjective}
              className="inline-flex items-center gap-1 text-xs font-semibold text-burnt hover:underline"
            >
              <Plus className="w-3.5 h-3.5" /> Add Objective
            </button>
          </div>
          <div className="space-y-2">
            {objectives.map((obj, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={obj}
                  onChange={(e) =>
                    setObjectives((prev) =>
                      prev.map((item, i) => (i === idx ? e.target.value : item))
                    )
                  }
                  placeholder={`Objective ${idx + 1}`}
                  className="flex-1 px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                />
                {objectives.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveObjective(idx)}
                    className="p-2 text-crimson hover:bg-crimson/10 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-navy mb-1.5">Prerequisites</label>
          <input
            type="text"
            value={form.prerequisites}
            onChange={(e) => setForm({ ...form, prerequisites: e.target.value })}
            placeholder="e.g., Basic Meteorology"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => submitCourse('Draft')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-navy text-sm font-semibold"
          >
            <Save className="w-4 h-4" />
            Save as Draft
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-burnt hover:bg-burnt-dark text-white text-sm font-semibold shadow-sm"
          >
            <Send className="w-4 h-4" />
            Publish Course
          </button>
        </div>
      </form>
    </div>
  );
}
