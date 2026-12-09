import React from 'react';
import {
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Award,
  ArrowRight,
  Calendar,
  Megaphone,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import { useData } from '../../context/DataContext';

export default function TraineeOverview({ onNavigateTab, onOpenCourse }) {
  const { db, currentUser, enrollCourse } = useData();

  const myEnrollments = db.enrollments.filter((e) => e.traineeId === currentUser.id);
  const completedCount = myEnrollments.filter((e) => e.progress === 100).length;
  const enrolledCourseIds = new Set(myEnrollments.map((e) => e.courseId));

  const availableAssessments = db.assessments.filter(
    (a) => a.status === 'Published' && enrolledCourseIds.has(a.courseId)
  );
  const pendingAssessments = availableAssessments.filter(
    (a) => !db.submissions.some((s) => s.assessmentId === a.id && s.traineeId === currentUser.id)
  );

  const myCerts = db.certificates.filter((c) => c.traineeId === currentUser.id);

  const progressChartData = myEnrollments.map((e) => {
    const course = db.courses.find((c) => c.id === e.courseId);
    return {
      name:
        course?.title && course.title.length > 18
          ? `${course.title.slice(0, 18)}…`
          : course?.title || 'Course',
      Progress: e.progress,
    };
  });

  const recentCourses = [...myEnrollments]
    .sort((a, b) => (b.lastAccessedAt || '').localeCompare(a.lastAccessedAt || ''))
    .slice(0, 3)
    .map((e) => ({
      ...e,
      course: db.courses.find((c) => c.id === e.courseId),
    }))
    .filter((x) => x.course);

  const recommendedCourses = db.courses
    .filter((c) => c.status === 'Published' && !enrolledCourseIds.has(c.id))
    .slice(0, 3);

  const announcements = db.announcements
    .filter(
      (a) => a.status === 'Published' && (a.targetRole === 'all' || a.targetRole === 'trainee')
    )
    .slice(0, 3);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Enrolled Courses"
          value={myEnrollments.length}
          icon={BookOpen}
          accent="navy"
        />
        <StatCard
          title="Completed Courses"
          value={completedCount}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Pending Assessments"
          value={pendingAssessments.length}
          icon={ClipboardCheck}
          accent="burnt"
        />
        <StatCard
          title="Certificates Earned"
          value={myCerts.length}
          icon={Award}
          accent="golden"
        />
      </div>

      {/* Chart + Recently Accessed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h3 className="text-sm font-bold text-navy mb-1">Learning Progress Overview</h3>
          <p className="text-xs text-slate-500 mb-4">Completion percentage across your enrolled courses</p>
          {progressChartData.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-xs text-slate-500">
              Enroll in a course to track your progress here.
            </div>
          ) : (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={progressChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#475569' }} />
                  <Tooltip />
                  <Bar dataKey="Progress" fill="#fcbf49" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Recently Accessed */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-navy">Recently Accessed Courses</h3>
            <button
              onClick={() => onNavigateTab('my-learning')}
              className="text-xs font-semibold text-burnt hover:underline"
            >
              View All
            </button>
          </div>
          {recentCourses.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">No enrolled courses yet.</p>
          ) : (
            <div className="space-y-3 flex-1">
              {recentCourses.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-xl border border-slate-200 hover:border-burnt/40 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-navy truncate">{item.course.title}</p>
                    <span className="text-xs font-bold text-burnt">{item.progress}%</span>
                  </div>
                  <div className="mt-2 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-golden rounded-full"
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                  <div className="mt-2.5 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">
                      Last accessed: {item.lastAccessedAt}
                    </span>
                    <button
                      onClick={() => onOpenCourse(item.courseId)}
                      className="text-xs font-semibold text-navy hover:text-burnt inline-flex items-center gap-1"
                    >
                      Continue <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Grid: Upcoming Deadlines, Recommended Courses, Announcements */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-navy">Upcoming Assessment Deadlines</h3>
            <button
              onClick={() => onNavigateTab('assessments')}
              className="text-xs font-semibold text-burnt hover:underline"
            >
              Open
            </button>
          </div>
          {pendingAssessments.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              You have no pending assessments!
            </p>
          ) : (
            <div className="space-y-3">
              {pendingAssessments.slice(0, 4).map((a) => {
                const course = db.courses.find((c) => c.id === a.courseId);
                return (
                  <div
                    key={a.id}
                    className="p-3 rounded-xl bg-beige-light/40 border border-beige text-xs"
                  >
                    <p className="font-bold text-navy">{a.title}</p>
                    <p className="text-slate-600 mt-0.5">{course?.title}</p>
                    <p className="text-burnt font-semibold mt-1.5 inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> Due: {a.deadline} • {a.timeLimit} mins
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-navy">Recommended Courses</h3>
            <button
              onClick={() => onNavigateTab('browse')}
              className="text-xs font-semibold text-burnt hover:underline"
            >
              Browse All
            </button>
          </div>
          {recommendedCourses.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              You are enrolled in all published courses!
            </p>
          ) : (
            <div className="space-y-3">
              {recommendedCourses.map((c) => (
                <div
                  key={c.id}
                  className="p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-navy truncate">{c.title}</p>
                    <p className="text-slate-500">
                      {c.category} • {c.duration}
                    </p>
                  </div>
                  <button
                    onClick={() => enrollCourse(currentUser.id, c.id)}
                    className="px-3 py-1.5 rounded-lg bg-burnt hover:bg-burnt-dark text-white font-semibold shrink-0"
                  >
                    Enroll
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-navy">Announcements</h3>
            <Megaphone className="w-4 h-4 text-burnt" />
          </div>
          <div className="space-y-3">
            {announcements.map((a) => (
              <div key={a.id} className="p-3 rounded-xl border border-slate-100 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-navy line-clamp-1">{a.title}</p>
                  <StatusBadge status={a.priority} />
                </div>
                <p className="text-slate-600 mt-1 line-clamp-2">{a.message}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
