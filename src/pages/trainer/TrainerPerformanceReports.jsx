import React, { useState } from 'react';
import { Award, TrendingUp, Users, ClipboardCheck } from 'lucide-react';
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
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';

export default function TrainerPerformanceReports() {
  const { db, currentUser } = useData();
  const [courseFilter, setCourseFilter] = useState('All');

  const myCourses = db.courses.filter((c) => c.trainerId === currentUser.id);
  const targetCourses =
    courseFilter === 'All' ? myCourses : myCourses.filter((c) => c.id === courseFilter);
  const targetIds = new Set(targetCourses.map((c) => c.id));

  const enrollments = db.enrollments.filter((e) => targetIds.has(e.courseId));
  const submissions = db.submissions.filter((s) => targetIds.has(s.courseId));

  const avgScore =
    submissions.length > 0
      ? Math.round(
          submissions.reduce((acc, s) => acc + (s.score / s.totalMarks) * 100, 0) /
            submissions.length
        )
      : 0;

  const completionPct =
    enrollments.length > 0
      ? Math.round(
          (enrollments.filter((e) => e.status === 'Completed').length / enrollments.length) * 100
        )
      : 0;

  const chartData = targetCourses.map((c) => {
    const enrs = enrollments.filter((e) => e.courseId === c.id);
    const avgProgress =
      enrs.length > 0
        ? Math.round(enrs.reduce((acc, e) => acc + e.progress, 0) / enrs.length)
        : 0;
    const subs = submissions.filter((s) => s.courseId === c.id);
    const avgAsm =
      subs.length > 0
        ? Math.round(subs.reduce((acc, s) => acc + (s.score / s.totalMarks) * 100, 0) / subs.length)
        : 0;
    return {
      name: c.title.length > 18 ? `${c.title.slice(0, 18)}…` : c.title,
      'Avg Completion %': avgProgress,
      'Avg Score %': avgAsm,
    };
  });

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-navy">Performance &amp; Outcome Reports</h2>
          <p className="text-xs text-slate-500">
            Track trainee progress, participation, and assessment outcomes across your courses.
          </p>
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
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Avg Assessment Score" value={`${avgScore}%`} icon={Award} accent="navy" />
        <StatCard
          title="Course Completion Rate"
          value={`${completionPct}%`}
          icon={TrendingUp}
          accent="burnt"
        />
        <StatCard
          title="Trainee Participation"
          value={enrollments.length}
          icon={Users}
          accent="golden"
        />
        <StatCard
          title="Assessments Graded"
          value={submissions.length}
          icon={ClipboardCheck}
          accent="emerald"
        />
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
        <h3 className="text-sm font-bold text-navy mb-1">
          Course Completion vs Assessment Score
        </h3>
        <p className="text-xs text-slate-500 mb-4">Percentage comparison across selected courses</p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#475569' }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="Avg Completion %" fill="#003049" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Avg Score %" fill="#f77f00" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="text-sm font-bold text-navy">Recent Assessment Results</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-navy text-xs uppercase tracking-wider border-b border-slate-200">
                <th className="py-3 px-4 font-semibold">Trainee</th>
                <th className="py-3 px-4 font-semibold">Assessment</th>
                <th className="py-3 px-4 font-semibold">Score</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold">Submitted On</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {submissions.map((s) => {
                const trainee = db.users.find((u) => u.id === s.traineeId);
                const asm = db.assessments.find((a) => a.id === s.assessmentId);
                return (
                  <tr key={s.id}>
                    <td className="py-3 px-4 font-semibold text-navy">{trainee?.name}</td>
                    <td className="py-3 px-4 text-slate-700">{asm?.title}</td>
                    <td className="py-3 px-4 font-bold text-navy">
                      {s.score}/{s.totalMarks}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={s.passed ? 'Pass' : 'Fail'} />
                    </td>
                    <td className="py-3 px-4 text-slate-500">{s.submittedAt.slice(0, 10)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
