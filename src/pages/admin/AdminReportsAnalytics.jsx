import React, { useState } from 'react';
import { Download, Calendar } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { DEPARTMENTS } from '../../data/seedData';

export default function AdminReportsAnalytics() {
  const { db } = useData();
  const toast = useToast();

  const [fromDate, setFromDate] = useState('2026-01-01');
  const [toDate, setToDate] = useState('2026-12-31');

  const filteredEnrollments = db.enrollments.filter(
    (e) => e.enrolledAt >= fromDate && e.enrolledAt <= toDate
  );

  // Course stats
  const courseStats = db.courses.map((c) => {
    const enrs = filteredEnrollments.filter((e) => e.courseId === c.id);
    const completed = enrs.filter((e) => e.status === 'Completed').length;
    const rate = enrs.length > 0 ? Math.round((completed / enrs.length) * 100) : 0;
    const subs = db.submissions.filter((s) => s.courseId === c.id);
    const avgScore =
      subs.length > 0
        ? Math.round(
            subs.reduce((acc, s) => acc + (s.score / s.totalMarks) * 100, 0) / subs.length
          )
        : 0;
    return {
      id: c.id,
      title: c.title,
      shortTitle: c.title.length > 16 ? `${c.title.slice(0, 16)}…` : c.title,
      enrolled: enrs.length,
      completed,
      completionRate: rate,
      avgScore,
    };
  });

  // Department-wise participation
  const deptStats = DEPARTMENTS.map((dept) => {
    const deptUsers = db.users.filter((u) => u.department === dept && u.role === 'trainee');
    const deptIds = new Set(deptUsers.map((u) => u.id));
    const deptEnrs = filteredEnrollments.filter((e) => deptIds.has(e.traineeId));
    const deptCompleted = deptEnrs.filter((e) => e.status === 'Completed').length;
    return {
      department: dept,
      trainees: deptUsers.length,
      enrollments: deptEnrs.length,
      completions: deptCompleted,
    };
  });

  // Trainer activity
  const trainerActivity = db.users
    .filter((u) => u.role === 'trainer')
    .map((t) => {
      const courses = db.courses.filter((c) => c.trainerId === t.id);
      const courseIds = new Set(courses.map((c) => c.id));
      const enrollments = filteredEnrollments.filter((e) => courseIds.has(e.courseId)).length;
      const assessments = db.assessments.filter((a) => a.trainerId === t.id).length;
      return {
        name: t.name,
        department: t.department,
        coursesCount: courses.length,
        assessmentsCount: assessments,
        traineesEnrolled: enrollments,
      };
    });

  const handleExportCsv = () => {
    const headers = [
      'Course Title',
      'Enrolled Trainees',
      'Completed Trainees',
      'Completion Rate (%)',
      'Avg Assessment Score (%)',
    ];
    const csvRows = [
      headers.join(','),
      ...courseStats.map((r) =>
        [
          `"${r.title.replace(/"/g, '""')}"`,
          r.enrolled,
          r.completed,
          r.completionRate,
          r.avgScore,
        ].join(',')
      ),
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `capacity-connect-analytics-${fromDate}-to-${toDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('Analytics report exported as CSV.');
  };

  return (
    <div className="space-y-6">
      {/* Date Filters & Export */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 font-bold text-navy">
            <Calendar className="w-4 h-4 text-burnt" />
            Date Range:
          </span>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 text-navy"
          />
          <span className="text-slate-400">to</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 text-navy"
          />
        </div>

        <button
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-burnt hover:bg-burnt-dark text-white text-xs font-semibold shadow-sm transition-colors"
        >
          <Download className="w-4 h-4" />
          Export CSV Report
        </button>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="text-sm font-bold text-navy mb-1">Course Enrollment &amp; Completion</h3>
          <p className="text-xs text-slate-500 mb-4">Filtered by enrollment date window</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={courseStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="shortTitle" tick={{ fontSize: 10, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="enrolled" name="Enrolled" fill="#003049" radius={[4, 4, 0, 0]} />
                <Bar dataKey="completed" name="Completed" fill="#f77f00" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="text-sm font-bold text-navy mb-1">Department-wise Participation</h3>
          <p className="text-xs text-slate-500 mb-4">Enrollments &amp; completions by department</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="department" tick={{ fontSize: 10, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="enrollments" name="Enrollments" fill="#fcbf49" radius={[4, 4, 0, 0]} />
                <Bar dataKey="completions" name="Completions" fill="#003049" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Course Completion & Assessment Performance Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="text-sm font-bold text-navy">
            Course Completion &amp; Assessment Performance
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-navy text-xs uppercase tracking-wider border-b border-slate-200">
                <th className="py-3 px-4 font-semibold">Course</th>
                <th className="py-3 px-4 font-semibold">Enrolled</th>
                <th className="py-3 px-4 font-semibold">Completed</th>
                <th className="py-3 px-4 font-semibold">Completion Rate</th>
                <th className="py-3 px-4 font-semibold">Avg Assessment Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {courseStats.map((r) => (
                <tr key={r.id}>
                  <td className="py-3 px-4 font-semibold text-navy">{r.title}</td>
                  <td className="py-3 px-4">{r.enrolled}</td>
                  <td className="py-3 px-4">{r.completed}</td>
                  <td className="py-3 px-4 font-bold text-burnt-dark">{r.completionRate}%</td>
                  <td className="py-3 px-4 font-bold text-navy">{r.avgScore}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Trainer Activity Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="text-sm font-bold text-navy">Trainer Activity Summary</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-navy text-xs uppercase tracking-wider border-b border-slate-200">
                <th className="py-3 px-4 font-semibold">Trainer</th>
                <th className="py-3 px-4 font-semibold">Department</th>
                <th className="py-3 px-4 font-semibold">Courses Managed</th>
                <th className="py-3 px-4 font-semibold">Assessments Created</th>
                <th className="py-3 px-4 font-semibold">Total Enrollments</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {trainerActivity.map((t) => (
                <tr key={t.name}>
                  <td className="py-3 px-4 font-semibold text-navy">{t.name}</td>
                  <td className="py-3 px-4 text-slate-600">{t.department}</td>
                  <td className="py-3 px-4 font-bold text-navy">{t.coursesCount}</td>
                  <td className="py-3 px-4">{t.assessmentsCount}</td>
                  <td className="py-3 px-4 font-bold text-burnt-dark">{t.traineesEnrolled}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
