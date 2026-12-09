import React, { useState, useMemo } from 'react';
import { Search, Eye } from 'lucide-react';
import { useData } from '../../context/DataContext';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import EmptyState from '../../components/EmptyState';

export default function TrainerTraineeManagement() {
  const { db, currentUser } = useData();
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('All');
  const [selectedRow, setSelectedRow] = useState(null);

  const myCourses = db.courses.filter((c) => c.trainerId === currentUser.id);
  const myCourseIds = new Set(myCourses.map((c) => c.id));

  const rows = useMemo(() => {
    return db.enrollments
      .filter((e) => myCourseIds.has(e.courseId))
      .map((e) => {
        const trainee = db.users.find((u) => u.id === e.traineeId);
        const course = myCourses.find((c) => c.id === e.courseId);
        const subs = db.submissions.filter(
          (s) => s.traineeId === e.traineeId && s.courseId === e.courseId
        );
        const latestSub = subs[0];
        return {
          ...e,
          trainee,
          course,
          latestSub,
          subs,
        };
      })
      .filter((r) => {
        const q = search.toLowerCase();
        const matchQ =
          (r.trainee?.name || '').toLowerCase().includes(q) ||
          (r.trainee?.email || '').toLowerCase().includes(q);
        const matchC = courseFilter === 'All' || r.courseId === courseFilter;
        return matchQ && matchC;
      });
  }, [db.enrollments, db.users, db.submissions, myCourses, search, courseFilter]);

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search enrolled trainee..."
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <select
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium text-navy"
        >
          <option value="All">All My Courses</option>
          {myCourses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
        <span className="text-xs text-slate-500 ml-auto">{rows.length} enrolled records</span>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          title="No Enrolled Trainees Found"
          description="No trainees match your current filter criteria."
        />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-navy text-white text-xs uppercase tracking-wider">
                  <th className="py-3.5 px-4 font-semibold">Name</th>
                  <th className="py-3.5 px-4 font-semibold">Email</th>
                  <th className="py-3.5 px-4 font-semibold">Department</th>
                  <th className="py-3.5 px-4 font-semibold">Course</th>
                  <th className="py-3.5 px-4 font-semibold">Progress</th>
                  <th className="py-3.5 px-4 font-semibold">Assessment Score</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {rows.map((r) => (
                  <tr key={r.id} className="hover:bg-beige-light/25">
                    <td className="py-3 px-4 font-semibold text-navy">{r.trainee?.name}</td>
                    <td className="py-3 px-4 text-xs text-slate-600">{r.trainee?.email}</td>
                    <td className="py-3 px-4 text-xs text-slate-700">{r.trainee?.department}</td>
                    <td className="py-3 px-4 text-xs font-medium text-navy">{r.course?.title}</td>
                    <td className="py-3 px-4 w-36">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-golden rounded-full"
                            style={{ width: `${r.progress}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-navy">{r.progress}%</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold text-navy">
                      {r.latestSub
                        ? `${r.latestSub.score}/${r.latestSub.totalMarks} (${
                            r.latestSub.passed ? 'Pass' : 'Fail'
                          })`
                        : 'Pending'}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={r.status} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setSelectedRow(r)}
                        className="p-1.5 rounded-lg text-navy hover:bg-slate-100"
                        title="View trainee performance"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        isOpen={Boolean(selectedRow)}
        onClose={() => setSelectedRow(null)}
        title={selectedRow?.trainee?.name || 'Trainee Performance'}
        subtitle={`${selectedRow?.course?.title || ''} • ${selectedRow?.trainee?.department || ''}`}
      >
        {selectedRow && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-3 gap-3 bg-beige-light/50 p-3 rounded-xl text-center">
              <div>
                <span className="text-slate-500 block">Progress</span>
                <span className="text-base font-bold text-navy">{selectedRow.progress}%</span>
              </div>
              <div>
                <span className="text-slate-500 block">Lessons Done</span>
                <span className="text-base font-bold text-navy">
                  {selectedRow.completedLessonIds.length}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Attempts</span>
                <span className="text-base font-bold text-navy">{selectedRow.subs.length}</span>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-navy uppercase tracking-wider mb-2">
                Assessment Submissions
              </h4>
              {selectedRow.subs.length === 0 ? (
                <p className="text-slate-500">No assessment submissions recorded yet.</p>
              ) : (
                <div className="space-y-2">
                  {selectedRow.subs.map((s) => {
                    const asm = db.assessments.find((a) => a.id === s.assessmentId);
                    return (
                      <div
                        key={s.id}
                        className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200"
                      >
                        <div>
                          <p className="font-semibold text-navy">{asm?.title}</p>
                          <p className="text-slate-500">{s.submittedAt.slice(0, 10)}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-navy">
                            {s.score}/{s.totalMarks}
                          </span>
                          <StatusBadge status={s.passed ? 'Pass' : 'Fail'} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
