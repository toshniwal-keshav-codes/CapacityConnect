import React from 'react';
import {
  BookOpen,
  Users,
  CheckCircle2,
  Award,
  Calendar,
  Bell,
} from 'lucide-react';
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
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import { useData } from '../../context/DataContext';

export default function TrainerOverview({ onNavigateTab }) {
  const { db, currentUser } = useData();

  const myCourses = db.courses.filter((c) => c.trainerId === currentUser.id);
  const myCourseIds = new Set(myCourses.map((c) => c.id));
  const myEnrollments = db.enrollments.filter((e) => myCourseIds.has(e.courseId));
  const uniqueTrainees = new Set(myEnrollments.map((e) => e.traineeId));
  const activeCoursesCount = myCourses.filter((c) => c.status === 'Published').length;
  const completedEnrollmentsCount = myEnrollments.filter((e) => e.status === 'Completed').length;

  const myAssessments = db.assessments.filter((a) => myCourseIds.has(a.courseId));
  const mySubmissions = db.submissions.filter((s) => myCourseIds.has(s.courseId));

  const enrollmentChartData = myCourses.map((c) => {
    const enrs = myEnrollments.filter((e) => e.courseId === c.id);
    return {
      name: c.title.length > 18 ? `${c.title.slice(0, 18)}…` : c.title,
      Enrolled: enrs.length,
      Completed: enrs.filter((e) => e.status === 'Completed').length,
    };
  });

  const performanceChartData = myCourses.map((c) => {
    const subs = mySubmissions.filter((s) => s.courseId === c.id);
    const avg =
      subs.length > 0
        ? Math.round(subs.reduce((a, s) => a + (s.score / s.totalMarks) * 100, 0) / subs.length)
        : 0;
    return {
      name: c.title.length > 18 ? `${c.title.slice(0, 18)}…` : c.title,
      'Avg Score %': avg,
    };
  });

  const notifications = db.announcements
    .filter(
      (a) => a.status === 'Published' && (a.targetRole === 'all' || a.targetRole === 'trainer')
    )
    .slice(0, 4);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Courses" value={myCourses.length} icon={BookOpen} accent="navy" />
        <StatCard
          title="Total Trainees"
          value={uniqueTrainees.size}
          icon={Users}
          accent="burnt"
        />
        <StatCard
          title="Active Courses"
          value={activeCoursesCount}
          icon={CheckCircle2}
          accent="golden"
        />
        <StatCard
          title="Course Completions"
          value={completedEnrollmentsCount}
          icon={Award}
          accent="emerald"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="text-sm font-bold text-navy mb-1">Course Enrollment Overview</h3>
          <p className="text-xs text-slate-500 mb-4">Enrolled vs completed trainees in your courses</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={enrollmentChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Enrolled" fill="#003049" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Completed" fill="#f77f00" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="text-sm font-bold text-navy mb-1">Trainee Performance by Course</h3>
          <p className="text-xs text-slate-500 mb-4">Average assessment percentage achieved</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={performanceChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="Avg Score %" fill="#fcbf49" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Submissions */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-navy">Recent Submissions</h3>
            <button
              onClick={() => onNavigateTab('trainees')}
              className="text-xs font-semibold text-burnt hover:underline"
            >
              View Trainees
            </button>
          </div>
          {mySubmissions.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">No assessment submissions yet.</p>
          ) : (
            <div className="space-y-3">
              {mySubmissions.slice(0, 4).map((s) => {
                const trainee = db.users.find((u) => u.id === s.traineeId);
                const asm = db.assessments.find((a) => a.id === s.assessmentId);
                return (
                  <div
                    key={s.id}
                    className="flex items-center justify-between p-2.5 rounded-lg border border-slate-100 text-xs"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="font-bold text-navy truncate">{trainee?.name}</p>
                      <p className="text-slate-500 truncate">{asm?.title}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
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

        {/* Upcoming Assessments */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-navy">Upcoming Assessments</h3>
            <button
              onClick={() => onNavigateTab('assessments')}
              className="text-xs font-semibold text-burnt hover:underline"
            >
              Manage
            </button>
          </div>
          {myAssessments.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">No assessments created yet.</p>
          ) : (
            <div className="space-y-3">
              {myAssessments.slice(0, 4).map((a) => (
                <div
                  key={a.id}
                  className="p-2.5 rounded-lg bg-beige-light/40 border border-beige text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-navy truncate">{a.title}</p>
                    <StatusBadge status={a.status} />
                  </div>
                  <p className="text-slate-600 mt-1 inline-flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-burnt" />
                    Deadline: {a.deadline} • {a.questions.length} MCQs
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Notifications */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-navy">Recent Notifications</h3>
            <Bell className="w-4 h-4 text-burnt" />
          </div>
          <div className="space-y-3">
            {notifications.map((n) => (
              <div key={n.id} className="p-2.5 rounded-lg border border-slate-100 text-xs">
                <p className="font-bold text-navy line-clamp-1">{n.title}</p>
                <p className="text-slate-600 mt-0.5 line-clamp-2">{n.message}</p>
                <p className="text-[10px] text-slate-400 mt-1">{n.createdAt}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
