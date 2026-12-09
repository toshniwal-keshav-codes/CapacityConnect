import React, { useState } from 'react';
import { Eye, Edit2, Trash2, Users, Clock, Plus } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { COURSE_CATEGORIES } from '../../data/seedData';
import CourseThumbnail from '../../components/CourseThumbnail';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';

export default function TrainerMyCourses({ onNavigateTab }) {
  const { db, currentUser, updateCourse, deleteCourse } = useData();
  const toast = useToast();

  const myCourses = db.courses.filter((c) => c.trainerId === currentUser.id);

  const [viewCourse, setViewCourse] = useState(null);
  const [editCourse, setEditCourse] = useState(null);
  const [traineesCourse, setTraineesCourse] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const handleSaveEdit = (e) => {
    e.preventDefault();
    updateCourse(editCourse.id, {
      title: editCourse.title,
      description: editCourse.description,
      category: editCourse.category,
      duration: editCourse.duration,
      status: editCourse.status,
      prerequisites: editCourse.prerequisites,
    });
    toast.success(`Updated "${editCourse.title}"`);
    setEditCourse(null);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-navy">My Assigned &amp; Created Courses</h2>
          <p className="text-xs text-slate-500">
            Manage curriculum modules, status, and enrolled learners.
          </p>
        </div>
        <button
          onClick={() => onNavigateTab('create-course')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-burnt hover:bg-burnt-dark text-white text-xs font-semibold"
        >
          <Plus className="w-4 h-4" />
          Create Course
        </button>
      </div>

      {myCourses.length === 0 ? (
        <EmptyState
          title="No Courses Yet"
          description="You haven't created any courses yet. Create your first course to get started."
          action={
            <button
              onClick={() => onNavigateTab('create-course')}
              className="px-4 py-2 rounded-xl bg-burnt text-white text-xs font-semibold"
            >
              Create Course
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {myCourses.map((c) => {
            const enrs = db.enrollments.filter((e) => e.courseId === c.id);
            return (
              <div
                key={c.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col"
              >
                <CourseThumbnail thumbnail={c.thumbnail} category={c.category} className="h-36" />
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-navy leading-snug">{c.title}</h3>
                    <StatusBadge status={c.status} />
                  </div>
                  <p className="mt-2 text-xs text-slate-600 line-clamp-2 flex-1">{c.description}</p>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-burnt" /> {c.duration}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-navy">
                      <Users className="w-3.5 h-3.5 text-navy" /> {enrs.length} Trainees
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setViewCourse(c)}
                      className="inline-flex items-center justify-center gap-1 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-navy text-xs font-semibold"
                    >
                      <Eye className="w-3.5 h-3.5" /> View Course
                    </button>
                    <button
                      onClick={() => setTraineesCourse(c)}
                      className="inline-flex items-center justify-center gap-1 py-2 rounded-lg bg-beige-light hover:bg-beige text-navy text-xs font-semibold"
                    >
                      <Users className="w-3.5 h-3.5" /> Trainees ({enrs.length})
                    </button>
                    <button
                      onClick={() => setEditCourse({ ...c })}
                      className="inline-flex items-center justify-center gap-1 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-burnt text-xs font-semibold"
                    >
                      <Edit2 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => setDeleteTarget(c)}
                      className="inline-flex items-center justify-center gap-1 py-2 rounded-lg border border-slate-200 hover:bg-crimson/10 text-crimson text-xs font-semibold"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* View Course Modal */}
      <Modal
        isOpen={Boolean(viewCourse)}
        onClose={() => setViewCourse(null)}
        title={viewCourse?.title || ''}
        subtitle={`${viewCourse?.category} • ${viewCourse?.duration}`}
      >
        {viewCourse && (
          <div className="space-y-4 text-xs">
            <p className="text-slate-600 leading-relaxed">{viewCourse.description}</p>
            {viewCourse.learningObjectives?.length > 0 && (
              <div>
                <h4 className="font-bold text-navy uppercase tracking-wider mb-1.5">
                  Learning Objectives
                </h4>
                <ul className="list-disc pl-4 space-y-1 text-slate-700">
                  {viewCourse.learningObjectives.map((obj, idx) => (
                    <li key={idx}>{obj}</li>
                  ))}
                </ul>
              </div>
            )}
            <div>
              <h4 className="font-bold text-navy uppercase tracking-wider mb-2">
                Modules &amp; Materials
              </h4>
              <div className="space-y-2">
                {(viewCourse.modules || []).map((m) => (
                  <div key={m.id} className="p-3 rounded-lg border border-slate-200">
                    <p className="font-bold text-navy">{m.title}</p>
                    <ul className="mt-1 space-y-1 text-slate-600">
                      {m.lessons.map((l) => (
                        <li key={l.id} className="flex justify-between">
                          <span>• {l.title}</span>
                          <span className="uppercase font-semibold text-burnt text-[10px]">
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

      {/* Enrolled Trainees Modal */}
      <Modal
        isOpen={Boolean(traineesCourse)}
        onClose={() => setTraineesCourse(null)}
        title={`Enrolled Trainees — ${traineesCourse?.title || ''}`}
      >
        {traineesCourse && (
          <div className="space-y-2.5">
            {db.enrollments.filter((e) => e.courseId === traineesCourse.id).length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">
                No trainees enrolled in this course yet.
              </p>
            ) : (
              db.enrollments
                .filter((e) => e.courseId === traineesCourse.id)
                .map((e) => {
                  const trainee = db.users.find((u) => u.id === e.traineeId);
                  return (
                    <div
                      key={e.id}
                      className="flex items-center justify-between p-3 rounded-xl border border-slate-200 text-xs"
                    >
                      <div>
                        <p className="font-bold text-navy">{trainee?.name}</p>
                        <p className="text-slate-500">{trainee?.department}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-navy">{e.progress}%</span>
                        <StatusBadge status={e.status} />
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        )}
      </Modal>

      {/* Edit Course Modal */}
      <Modal
        isOpen={Boolean(editCourse)}
        onClose={() => setEditCourse(null)}
        title="Edit Course"
      >
        {editCourse && (
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">Course Title</label>
              <input
                type="text"
                value={editCourse.title}
                onChange={(e) => setEditCourse({ ...editCourse, title: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">Description</label>
              <textarea
                rows={3}
                value={editCourse.description}
                onChange={(e) => setEditCourse({ ...editCourse, description: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">Category</label>
                <select
                  value={editCourse.category}
                  onChange={(e) => setEditCourse({ ...editCourse, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                >
                  {COURSE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">Duration</label>
                <input
                  type="text"
                  value={editCourse.duration}
                  onChange={(e) => setEditCourse({ ...editCourse, duration: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">Status</label>
                <select
                  value={editCourse.status}
                  onChange={(e) => setEditCourse({ ...editCourse, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                >
                  <option value="Published">Published</option>
                  <option value="Draft">Draft</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditCourse(null)}
                className="px-4 py-2 rounded-lg text-sm bg-slate-100 text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-burnt text-white hover:bg-burnt-dark"
              >
                Save Changes
              </button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          deleteCourse(deleteTarget.id);
          toast.success(`Deleted "${deleteTarget.title}"`);
        }}
        title="Delete Course"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        confirmText="Delete Course"
      />
    </div>
  );
}
