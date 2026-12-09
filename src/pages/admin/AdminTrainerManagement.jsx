import React, { useState } from 'react';
import { BookOpen, Users, Edit2, Eye } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { DEPARTMENTS } from '../../data/seedData';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';

export default function AdminTrainerManagement() {
  const { db, updateUser } = useData();
  const toast = useToast();

  const [selectedTrainer, setSelectedTrainer] = useState(null);
  const [editTrainer, setEditTrainer] = useState(null);

  const trainers = db.users.filter((u) => u.role === 'trainer');

  const getTrainerStats = (trainerId) => {
    const courses = db.courses.filter((c) => c.trainerId === trainerId);
    const courseIds = new Set(courses.map((c) => c.id));
    const uniqueTrainees = new Set(
      db.enrollments.filter((e) => courseIds.has(e.courseId)).map((e) => e.traineeId)
    );
    return { courses, traineeCount: uniqueTrainees.size };
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateUser(editTrainer.id, {
      name: editTrainer.name,
      department: editTrainer.department,
      designation: editTrainer.designation,
      expertise: editTrainer.expertise,
      status: editTrainer.status,
    });
    toast.success(`Updated trainer profile for ${editTrainer.name}`);
    setEditTrainer(null);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {trainers.map((t) => {
          const { courses, traineeCount } = getTrainerStats(t.id);
          return (
            <div
              key={t.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-navy">{t.name}</h3>
                    <p className="text-xs text-slate-500">{t.designation}</p>
                  </div>
                  <StatusBadge status={t.status} />
                </div>

                <div className="mt-4 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Department</span>
                    <span className="font-semibold text-navy">{t.department}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Expertise</span>
                    <span className="font-medium text-slate-700">
                      {t.expertise || 'Domain Specialist'}
                    </span>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <div className="bg-beige-light/60 rounded-xl p-3 text-center">
                    <div className="flex items-center justify-center gap-1 text-navy font-bold text-lg">
                      <BookOpen className="w-4 h-4 text-burnt" />
                      {courses.length}
                    </div>
                    <p className="text-[11px] text-slate-600">Courses</p>
                  </div>
                  <div className="bg-beige-light/60 rounded-xl p-3 text-center">
                    <div className="flex items-center justify-center gap-1 text-navy font-bold text-lg">
                      <Users className="w-4 h-4 text-burnt" />
                      {traineeCount}
                    </div>
                    <p className="text-[11px] text-slate-600">Trainees</p>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2">
                <button
                  onClick={() => setSelectedTrainer({ ...t, courses, traineeCount })}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-navy text-xs font-semibold"
                >
                  <Eye className="w-3.5 h-3.5" /> View Profile
                </button>
                <button
                  onClick={() => setEditTrainer({ ...t })}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-burnt hover:bg-burnt-dark text-white text-xs font-semibold"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Manage
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* View Trainer Modal */}
      <Modal
        isOpen={Boolean(selectedTrainer)}
        onClose={() => setSelectedTrainer(null)}
        title={selectedTrainer?.name || 'Trainer Profile'}
        subtitle={`${selectedTrainer?.department} • ${selectedTrainer?.employeeId}`}
      >
        {selectedTrainer && (
          <div className="space-y-4 text-xs">
            <p className="text-slate-600 leading-relaxed">
              {selectedTrainer.bio || 'Assigned capacity building faculty.'}
            </p>
            <div>
              <span className="font-bold text-navy uppercase tracking-wider block mb-2">
                Assigned Courses ({selectedTrainer.courses.length})
              </span>
              {selectedTrainer.courses.length === 0 ? (
                <p className="text-slate-500">No courses assigned yet.</p>
              ) : (
                <div className="space-y-2">
                  {selectedTrainer.courses.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200"
                    >
                      <span className="font-semibold text-navy">{c.title}</span>
                      <StatusBadge status={c.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Edit Trainer Modal */}
      <Modal
        isOpen={Boolean(editTrainer)}
        onClose={() => setEditTrainer(null)}
        title="Manage Trainer Profile"
      >
        {editTrainer && (
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">Full Name</label>
              <input
                type="text"
                value={editTrainer.name}
                onChange={(e) => setEditTrainer({ ...editTrainer, name: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">Department</label>
                <select
                  value={editTrainer.department}
                  onChange={(e) => setEditTrainer({ ...editTrainer, department: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">Status</label>
                <select
                  value={editTrainer.status}
                  onChange={(e) => setEditTrainer({ ...editTrainer, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                >
                  <option value="Active">Active</option>
                  <option value="Pending">Pending</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">Designation</label>
              <input
                type="text"
                value={editTrainer.designation}
                onChange={(e) => setEditTrainer({ ...editTrainer, designation: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">Expertise</label>
              <input
                type="text"
                value={editTrainer.expertise || ''}
                onChange={(e) => setEditTrainer({ ...editTrainer, expertise: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditTrainer(null)}
                className="px-4 py-2 rounded-lg text-sm bg-slate-100 text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-burnt text-white hover:bg-burnt-dark"
              >
                Save Trainer
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
