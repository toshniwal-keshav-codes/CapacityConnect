import React from 'react';
import {
  Users,
  GraduationCap,
  UserCheck,
  BookOpen,
  ClipboardList,
  Award,
  Check,
  X,
  Activity,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';

export default function AdminOverview({ onNavigateTab }) {
  const { db, approveUser, rejectUser } = useData();
  const toast = useToast();

  const trainees = db.users.filter((u) => u.role === 'trainee');
  const trainers = db.users.filter((u) => u.role === 'trainer');
  const activeEnrollments = db.enrollments.filter((e) => e.status === 'In Progress').length;
  const completedEnrollments = db.enrollments.filter((e) => e.status === 'Completed').length;
  const pendingUsers = db.users.filter((u) => u.status === 'Pending');

  // Monthly Enrollment Data (derived from enrollments + realistic historical baseline)
  const monthlyData = [
    { month: 'Jul', enrollments: 8, completions: 4 },
    { month: 'Aug', enrollments: 12, completions: 7 },
    { month: 'Sep', enrollments: 15, completions: 9 },
    { month: 'Oct', enrollments: 19, completions: 12 },
    { month: 'Nov', enrollments: 22, completions: 16 },
    {
      month: 'Dec',
      enrollments: db.enrollments.length + 10,
      completions: completedEnrollments + 8,
    },
  ];

  // Course Completion Breakdown
  const courseCompletionData = db.courses.slice(0, 6).map((c) => {
    const enrs = db.enrollments.filter((e) => e.courseId === c.id);
    const completed = enrs.filter((e) => e.status === 'Completed').length;
    const inProgress = enrs.length - completed;
    return {
      name: c.title.length > 18 ? `${c.title.slice(0, 18)}…` : c.title,
      Completed: completed,
      'In Progress': inProgress,
    };
  });

  // Popular Courses sorted by enrollment count
  const popularCourses = [...db.courses]
    .map((c) => ({
      ...c,
      count: db.enrollments.filter((e) => e.courseId === c.id).length,
      trainerName: db.users.find((u) => u.id === c.trainerId)?.name || 'Trainer',
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const pieData = [
    { name: 'Completed', value: completedEnrollments || 1, color: '#003049' },
    { name: 'In Progress', value: activeEnrollments || 1, color: '#f77f00' },
  ];

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard title="Total Users" value={db.users.length} icon={Users} accent="navy" />
        <StatCard title="Total Trainees" value={trainees.length} icon={GraduationCap} accent="burnt" />
        <StatCard title="Total Trainers" value={trainers.length} icon={UserCheck} accent="golden" />
        <StatCard title="Total Courses" value={db.courses.length} icon={BookOpen} accent="navy" />
        <StatCard
          title="Active Enrollments"
          value={activeEnrollments}
          icon={ClipboardList}
          accent="burnt"
        />
        <StatCard
          title="Completed Courses"
          value={completedEnrollments}
          icon={Award}
          accent="emerald"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-navy">Monthly Enrollment &amp; Completion Trend</h3>
              <p className="text-xs text-slate-500">6-month institutional training activity</p>
            </div>
            <TrendingUp className="w-4 h-4 text-burnt" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="enrollments" name="Enrollments" fill="#003049" radius={[4, 4, 0, 0]} />
                <Bar dataKey="completions" name="Completions" fill="#f77f00" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="text-sm font-bold text-navy">Course Completion Ratio</h3>
          <p className="text-xs text-slate-500 mb-3">Overall enrollment status distribution</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="45%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Course-wise Completion Chart */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
        <h3 className="text-sm font-bold text-navy mb-1">Course Completion Breakdown</h3>
        <p className="text-xs text-slate-500 mb-4">Completed vs In-Progress trainees per course</p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={courseCompletionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="Completed" stackId="a" fill="#003049" />
              <Bar dataKey="In Progress" stackId="a" fill="#fcbf49" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Grid: Pending Approvals, Popular Courses, Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pending User Approvals */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-navy">Pending User Approvals</h3>
              <p className="text-xs text-slate-500">{pendingUsers.length} awaiting verification</p>
            </div>
            <button
              onClick={() => onNavigateTab('users')}
              className="text-xs font-semibold text-burnt hover:underline"
            >
              View All
            </button>
          </div>

          {pendingUsers.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">
              All user registrations have been reviewed.
            </p>
          ) : (
            <div className="space-y-3 flex-1">
              {pendingUsers.slice(0, 4).map((u) => (
                <div
                  key={u.id}
                  className="p-3 rounded-xl bg-beige-light/40 border border-beige flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-navy truncate">{u.name}</p>
                    <p className="text-[11px] text-slate-600 truncate">
                      {u.department} • <span className="capitalize">{u.role}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => {
                        approveUser(u.id);
                        toast.success(`Approved ${u.name}`);
                      }}
                      className="p-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
                      title="Approve"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        rejectUser(u.id);
                        toast.warning(`Rejected ${u.name}`);
                      }}
                      className="p-1.5 rounded-lg bg-crimson text-white hover:bg-crimson-dark"
                      title="Reject"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Popular Courses */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-navy">Popular Courses</h3>
            <button
              onClick={() => onNavigateTab('courses')}
              className="text-xs font-semibold text-burnt hover:underline"
            >
              Manage
            </button>
          </div>
          <div className="space-y-3">
            {popularCourses.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between gap-3 p-2.5 rounded-lg hover:bg-slate-50 border border-slate-100"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-navy truncate">{c.title}</p>
                  <p className="text-[11px] text-slate-500 truncate">{c.trainerName}</p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-golden/25 text-navy text-[11px] font-bold shrink-0">
                  {c.count} enrolled
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activities */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-navy">Recent Activities</h3>
            <Activity className="w-4 h-4 text-burnt" />
          </div>
          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {db.activities.slice(0, 6).map((act) => (
              <div key={act.id} className="flex items-start gap-2.5 text-xs">
                <span className="w-2 h-2 rounded-full bg-burnt mt-1.5 shrink-0" />
                <div>
                  <p className="text-slate-700 leading-snug">{act.message}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{act.timestamp}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
