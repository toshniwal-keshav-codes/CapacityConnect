import React, { useState } from 'react';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Eye,
  Globe,
  EyeOff,
  Users,
  Clock,
} from 'lucide-react';
import { useData, getCourseTotalLessons } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { COURSE_CATEGORIES } from '../../data/seedData';
import CourseThumbnail from '../../components/CourseThumbnail';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';

const THUMB_PRESETS = ['weather', 'satellite', 'climate', 'python', 'atmosphere', 'disaster'];

export default function AdminCourseManagement() {
  const { db, createCourse, updateCourse, deleteCourse, toggleCourseStatus } = useData();
  const toast = useToast();

  const trainers = db.users.filter((u) => u.role === 'trainer' && u.status === 'Active');

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [viewCourse, setViewCourse] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: COURSE_CATEGORIES[0],
    trainerId: trainers[0]?.id || '',
    duration: '4 Weeks',
    thumbnail: 'weather',
    status: 'Published',
  });

  const filtered = db.courses.filter((c) => {
    const matchQ =
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.description.toLowerCase().includes(search.toLowerCase());
    const matchCat = catFilter === 'All' || c.category === catFilter;
    return matchQ && matchCat;
  });

  const openAdd = () => {
    setEditingId(null);
    setForm({
      title: '',
      description: '',
      category: COURSE_CATEGORIES[0],
      trainerId: trainers[0]?.id || '',
      duration: '4 Weeks',
      thumbnail: 'weather',
      status: 'Published',
    });
    setFormOpen(true);
  };

  const openEdit = (course) => {
    setEditingId(course.id);
    setForm({
      title: course.title,
      description: course.description,
      category: course.category,
      trainerId: course.trainerId,
      duration: course.duration,
      thumbnail: course.thumbnail || 'weather',
      status: course.status,
    });
    setFormOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      toast.error('Course title and description are required.');
      return;
    }
    if (editingId) {
      updateCourse(editingId, form);
      toast.success(`Updated "${form.title}"`);
    } else {
      createCourse(form);
      toast.success(`Created "${form.title}"`);
    }
    setFormOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses..."
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-burnt/40 focus:border-burnt"
            />
          </div>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium text-navy"
          >
            <option value="All">All Categories</option>
            {COURSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-burnt hover:bg-burnt-dark text-white text-sm font-semibold transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add New Course
        </button>
      </div>

      {/* Courses Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No Courses Found"
          description="No courses match your search or category filter."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((course) => {
            const trainer = db.users.find((u) => u.id === course.trainerId);
            const enrolledCount = db.enrollments.filter((e) => e.courseId === course.id).length;
            const totalLessons = getCourseTotalLessons(course);
            return (
              <div
                key={course.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow"
              >
                <CourseThumbnail thumbnail={course.thumbnail} category={course.category} className="h-36" />
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-navy leading-snug">{course.title}</h3>
                    <StatusBadge status={course.status} />
                  </div>
                  <p className="mt-2 text-xs text-slate-600 line-clamp-2 flex-1">
                    {course.description}
                  </p>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span>{trainer?.name || 'Unassigned'}</span>
                    <span className="inline-flex items-center gap-3">
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-navy" /> {enrolledCount}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-burnt" /> {course.duration}
                      </span>
                    </span>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <button
                      onClick={() => setViewCourse({ ...course, trainerName: trainer?.name, totalLessons })}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-navy text-xs font-semibold"
                    >
                      <Eye className="w-3.5 h-3.5" /> Details
                    </button>
                    <button
                      onClick={() => {
                        toggleCourseStatus(course.id);
                        toast.info(
                          `${course.title} is now ${
                            course.status === 'Published' ? 'Unpublished' : 'Published'
                          }`
                        );
                      }}
                      className="px-2.5 py-2 rounded-lg bg-beige-light hover:bg-beige text-navy text-xs font-semibold"
                      title={course.status === 'Published' ? 'Unpublish' : 'Publish'}
                    >
                      {course.status === 'Published' ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Globe className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      onClick={() => openEdit(course)}
                      className="p-2 rounded-lg text-burnt hover:bg-burnt/10"
                      title="Edit course"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(course)}
                      className="p-2 rounded-lg text-crimson hover:bg-crimson/10"
                      title="Delete course"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Course Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingId ? 'Edit Course' : 'Add New Course'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-navy mb-1">Course Title *</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy mb-1">Description *</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              >
                {COURSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">Assigned Trainer</label>
              <select
                value={form.trainerId}
                onChange={(e) => setForm({ ...form, trainerId: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              >
                {trainers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">Duration</label>
              <input
                type="text"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                placeholder="e.g., 6 Weeks"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              >
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
                <option value="Unpublished">Unpublished</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy mb-1">
              Thumbnail Theme (or Image URL)
            </label>
            <div className="flex flex-wrap gap-2 mb-2">
              {THUMB_PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setForm({ ...form, thumbnail: p })}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize border ${
                    form.thumbnail === p
                      ? 'bg-navy text-white border-navy'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={form.thumbnail}
              onChange={(e) => setForm({ ...form, thumbnail: e.target.value })}
              placeholder="Preset key or https://..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 rounded-lg text-sm bg-slate-100 text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-burnt text-white hover:bg-burnt-dark"
            >
              {editingId ? 'Save Course' : 'Create Course'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Course Details Modal */}
      <Modal
        isOpen={Boolean(viewCourse)}
        onClose={() => setViewCourse(null)}
        title={viewCourse?.title || 'Course Details'}
        subtitle={`${viewCourse?.category} • ${viewCourse?.duration}`}
      >
        {viewCourse && (
          <div className="space-y-4 text-sm">
            <p className="text-slate-600 text-xs leading-relaxed">{viewCourse.description}</p>
            <div className="grid grid-cols-2 gap-3 bg-beige-light/40 p-3 rounded-xl text-xs">
              <div>
                <span className="text-slate-500 block">Trainer</span>
                <span className="font-bold text-navy">{viewCourse.trainerName}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Modules / Lessons</span>
                <span className="font-bold text-navy">
                  {viewCourse.modules?.length || 0} Modules • {viewCourse.totalLessons} Lessons
                </span>
              </div>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-navy mb-2">
                Curriculum Modules
              </h4>
              <div className="space-y-2">
                {(viewCourse.modules || []).map((m) => (
                  <div key={m.id} className="border border-slate-200 rounded-lg p-3">
                    <p className="text-xs font-bold text-navy">{m.title}</p>
                    <ul className="mt-1.5 space-y-1">
                      {m.lessons.map((l) => (
                        <li key={l.id} className="text-xs text-slate-600 flex justify-between">
                          <span>• {l.title}</span>
                          <span className="uppercase text-[10px] font-semibold text-burnt">
                            {l.type}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          deleteCourse(deleteTarget.id);
          toast.success(`Deleted "${deleteTarget.title}"`);
        }}
        title="Delete Course"
        message={`Deleting "${deleteTarget?.title}" will also remove associated enrollments and assessments. Proceed?`}
        confirmText="Delete Course"
      />
    </div>
  );
}
