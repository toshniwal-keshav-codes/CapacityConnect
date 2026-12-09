import React, { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { useData } from '../../context/DataContext';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';

export default function AdminEnrollmentManagement() {
  const { db } = useData();
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const rows = useMemo(() => {
    return db.enrollments
      .map((enr) => {
        const trainee = db.users.find((u) => u.id === enr.traineeId);
        const course = db.courses.find((c) => c.id === enr.courseId);
        const subs = db.submissions.filter(
          (s) => s.traineeId === enr.traineeId && s.courseId === enr.courseId
        );
        const latestSub = subs[0];
        return {
          ...enr,
          traineeName: trainee?.name || 'Unknown Trainee',
          department: trainee?.department || '-',
          courseTitle: course?.title || 'Unknown Course',
          scoreDisplay: latestSub
            ? `${latestSub.score}/${latestSub.totalMarks} (${latestSub.passed ? 'Pass' : 'Fail'})`
            : 'Not attempted',
        };
      })
      .filter((r) => {
        const q = search.toLowerCase();
        const matchQ =
          r.traineeName.toLowerCase().includes(q) || r.courseTitle.toLowerCase().includes(q);
        const matchC = courseFilter === 'All' || r.courseId === courseFilter;
        const matchS = statusFilter === 'All' || r.status === statusFilter;
        return matchQ && matchC && matchS;
      });
  }, [db.enrollments, db.users, db.courses, db.submissions, search, courseFilter, statusFilter]);

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search trainee or course..."
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-burnt/40 focus:border-burnt"
          />
        </div>
        <select
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium text-navy"
        >
          <option value="All">All Courses</option>
          {db.courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium text-navy"
        >
          <option value="All">All Statuses</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
        <span className="text-xs text-slate-500 ml-auto">{rows.length} enrollments</span>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          title="No Enrollment Records"
          description="No enrollment records match your active filters."
        />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-navy text-white text-xs uppercase tracking-wider">
                  <th className="py-3.5 px-4 font-semibold">Trainee Name</th>
                  <th className="py-3.5 px-4 font-semibold">Course</th>
                  <th className="py-3.5 px-4 font-semibold">Enrollment Date</th>
                  <th className="py-3.5 px-4 font-semibold">Progress</th>
                  <th className="py-3.5 px-4 font-semibold">Completion Status</th>
                  <th className="py-3.5 px-4 font-semibold">Assessment Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {rows.map((r) => (
                  <tr key={r.id} className="hover:bg-beige-light/25">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-navy">{r.traineeName}</p>
                      <p className="text-xs text-slate-500">{r.department}</p>
                    </td>
                    <td className="py-3 px-4 text-xs font-medium text-slate-800">
                      {r.courseTitle}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">{r.enrolledAt}</td>
                    <td className="py-3 px-4 w-40">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-golden rounded-full"
                            style={{ width: `${r.progress}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-navy w-9">{r.progress}%</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={r.status} />
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold text-navy">
                      {r.scoreDisplay}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
