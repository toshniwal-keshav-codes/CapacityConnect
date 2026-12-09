import React from 'react';
import { TrendingUp, BookOpen, CheckCircle2, ClipboardCheck } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useData, getCourseTotalLessons } from '../../context/DataContext';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';

export default function TraineeMyProgress() {
  const { db, currentUser } = useData();

  const myEnrollments = db.enrollments.filter((e) => e.traineeId === currentUser.id);
  const mySubmissions = db.submissions.filter((s) => s.traineeId === currentUser.id);

  const overallProgress =
    myEnrollments.length > 0
      ? Math.round(
          myEnrollments.reduce((acc, e) => acc + e.progress, 0) / myEnrollments.length
        )
      : 0;

  const totalCompletedLessons = myEnrollments.reduce(
    (acc, e) => acc + e.completedLessonIds.length,
    0
  );

  const avgScore =
    mySubmissions.length > 0
      ? Math.round(
          mySubmissions.reduce((acc, s) => acc + (s.score / s.totalMarks) * 100, 0) /
            mySubmissions.length
        )
      : 0;

  const chartData = myEnrollments.map((e) => {
    const course = db.courses.find((c) => c.id === e.courseId);
    return {
      name:
        course?.title && course.title.length > 18
          ? `${course.title.slice(0, 18)}…`
          : course?.title || 'Course',
      Progress: e.progress,
    };
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Overall Learning Progress"
          value={`${overallProgress}%`}
          icon={TrendingUp}
          accent="burnt"
        />
        <StatCard
          title="Courses Enrolled"
          value={myEnrollments.length}
          icon={BookOpen}
          accent="navy"
        />
        <StatCard
          title="Completed Lessons"
          value={totalCompletedLessons}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Avg Assessment Score"
          value={`${avgScore}%`}
          icon={ClipboardCheck}
          accent="golden"
        />
      </div>

      {/* Course Progress Chart + Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="text-sm font-bold text-navy mb-1">Course Progress Comparison</h3>
          <p className="text-xs text-slate-500 mb-4">Completion percentage per enrolled course</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="Progress" fill="#003049" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
          <h3 className="text-sm font-bold text-navy">Course-wise Progress Breakdown</h3>
          {myEnrollments.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">No enrolled courses yet.</p>
          ) : (
            <div className="space-y-4">
              {myEnrollments.map((e) => {
                const course = db.courses.find((c) => c.id === e.courseId);
                const total = getCourseTotalLessons(course);
                return (
                  <div key={e.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-navy">{course?.title}</span>
                      <span className="text-slate-600">
                        {e.completedLessonIds.length}/{total} lessons •{' '}
                        <strong className="text-burnt">{e.progress}%</strong>
                      </span>
                    </div>
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-golden rounded-full"
                        style={{ width: `${e.progress}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Assessment Scores Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="text-sm font-bold text-navy">My Assessment Scores</h3>
        </div>
        {mySubmissions.length === 0 ? (
          <p className="p-6 text-xs text-slate-500 text-center">
            No assessments attempted yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-navy text-xs uppercase tracking-wider border-b border-slate-200">
                  <th className="py-3 px-4 font-semibold">Assessment</th>
                  <th className="py-3 px-4 font-semibold">Course</th>
                  <th className="py-3 px-4 font-semibold">Marks Obtained</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {mySubmissions.map((s) => {
                  const asm = db.assessments.find((a) => a.id === s.assessmentId);
                  const course = db.courses.find((c) => c.id === s.courseId);
                  return (
                    <tr key={s.id}>
                      <td className="py-3 px-4 font-semibold text-navy">{asm?.title}</td>
                      <td className="py-3 px-4 text-slate-600">{course?.title}</td>
                      <td className="py-3 px-4 font-bold text-navy">
                        {s.score} / {s.totalMarks}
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
        )}
      </div>
    </div>
  );
}
