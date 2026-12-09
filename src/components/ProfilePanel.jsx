import React, { useState } from 'react';
import { Save, Award, BookOpen, ShieldCheck } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { DEPARTMENTS } from '../data/seedData';
import StatusBadge from './StatusBadge';

export default function ProfilePanel() {
  const { currentUser, updateUser, db } = useData();
  const toast = useToast();

  const [form, setForm] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    employeeId: currentUser?.employeeId || '',
    department: currentUser?.department || DEPARTMENTS[0],
    designation: currentUser?.designation || '',
    expertise: currentUser?.expertise || '',
    bio: currentUser?.bio || '',
  });

  const completedEnrollments = db.enrollments.filter(
    (e) => e.traineeId === currentUser?.id && e.progress === 100
  );
  const completedCourses = completedEnrollments
    .map((e) => db.courses.find((c) => c.id === e.courseId))
    .filter(Boolean);

  const initials = (form.name || 'U')
    .split(' ')
    .filter((p) => !p.endsWith('.'))
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.designation.trim()) {
      toast.error('Name and designation are required.');
      return;
    }
    updateUser(currentUser.id, {
      name: form.name.trim(),
      department: form.department,
      designation: form.designation.trim(),
      expertise: form.expertise.trim(),
      bio: form.bio.trim(),
    });
    toast.success('Profile updated successfully.');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Profile Summary Card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col items-center text-center">
        <div className="w-24 h-24 rounded-full bg-navy text-golden text-2xl font-extrabold flex items-center justify-center shadow-md border-4 border-beige">
          {initials}
        </div>
        <h3 className="mt-4 text-lg font-bold text-navy">{currentUser?.name}</h3>
        <p className="text-sm text-slate-600">{currentUser?.designation}</p>
        <div className="mt-2 flex items-center gap-2">
          <StatusBadge status={currentUser?.status || 'Active'} />
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-beige-light text-navy capitalize">
            {currentUser?.role}
          </span>
        </div>

        <div className="w-full mt-6 pt-5 border-t border-slate-100 space-y-2.5 text-left text-xs">
          <div className="flex justify-between">
            <span className="text-slate-500">Employee ID</span>
            <span className="font-semibold text-navy font-mono">{currentUser?.employeeId}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Department</span>
            <span className="font-semibold text-navy">{currentUser?.department}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Joined Portal</span>
            <span className="font-semibold text-navy">{currentUser?.joinedAt}</span>
          </div>
        </div>

        {currentUser?.role === 'trainee' && (
          <div className="w-full mt-6 pt-5 border-t border-slate-100 text-left">
            <h4 className="text-xs font-bold uppercase tracking-wider text-navy flex items-center gap-1.5 mb-3">
              <Award className="w-4 h-4 text-burnt" />
              Completed Courses ({completedCourses.length})
            </h4>
            {completedCourses.length === 0 ? (
              <p className="text-xs text-slate-500">No courses completed yet.</p>
            ) : (
              <ul className="space-y-2">
                {completedCourses.map((c) => (
                  <li
                    key={c.id}
                    className="flex items-center gap-2 text-xs bg-beige-light/60 px-3 py-2 rounded-lg text-navy font-medium"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-burnt shrink-0" />
                    <span className="truncate">{c.title}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Edit Profile Form */}
      <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-navy">Personal & Official Details</h3>
            <p className="text-xs text-slate-500">
              Update your profile information across Capacity Connect.
            </p>
          </div>
          <ShieldCheck className="w-5 h-5 text-burnt" />
        </div>

        <form onSubmit={handleSave} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy mb-1.5">Full Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-burnt/40 focus:border-burnt"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                value={form.email}
                disabled
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-500 text-sm cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy mb-1.5">Employee ID</label>
              <input
                type="text"
                value={form.employeeId}
                disabled
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-500 text-sm font-mono cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy mb-1.5">Department</label>
              <select
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-burnt/40 focus:border-burnt"
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy mb-1.5">Designation</label>
            <input
              type="text"
              value={form.designation}
              onChange={(e) => setForm({ ...form, designation: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-burnt/40 focus:border-burnt"
            />
          </div>

          {currentUser?.role === 'trainer' && (
            <div>
              <label className="block text-xs font-semibold text-navy mb-1.5">
                Domain Expertise
              </label>
              <input
                type="text"
                value={form.expertise}
                onChange={(e) => setForm({ ...form, expertise: e.target.value })}
                placeholder="e.g., Synoptic Meteorology, NWP Modeling"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-burnt/40 focus:border-burnt"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-navy mb-1.5">Bio / Summary</label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Brief professional background and current focus area..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-burnt/40 focus:border-burnt"
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-burnt hover:bg-burnt-dark text-white text-sm font-semibold shadow-sm transition-colors"
            >
              <Save className="w-4 h-4" />
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
