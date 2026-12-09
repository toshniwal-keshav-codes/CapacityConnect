import React from 'react';
import { Play, CheckCircle2, BookOpen } from 'lucide-react';
import { useData, getCourseTotalLessons } from '../../context/DataContext';
import CourseThumbnail from '../../components/CourseThumbnail';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';

export default function TraineeMyLearning({ onOpenCourse, onBrowse }) {
  const { db, currentUser } = useData();

  const myEnrollments = db.enrollments
    .filter((e) => e.traineeId === currentUser.id)
    .map((e) => {
      const course = db.courses.find((c) => c.id === e.courseId);
      const trainer = db.users.find((u) => u.id === course?.trainerId);
      const totalLessons = getCourseTotalLessons(course);
      const completedModules = (course?.modules || []).filter(
        (m) =>
          m.lessons.length > 0 &&
          m.lessons.every((l) => e.completedLessonIds.includes(l.id))
      ).length;
      return { ...e, course, trainer, totalLessons, completedModules };
    })
    .filter((item) => item.course);

  if (myEnrollments.length === 0) {
    return (
      <EmptyState
        icon={BookOpen}
        title="No Enrolled Courses Yet"
        description="Explore the Capacity Connect catalog to enroll in Meteorology, Satellite, or Climate courses."
        action={
          <button
            onClick={onBrowse}
            className="px-5 py-2.5 rounded-xl bg-burnt hover:bg-burnt-dark text-white text-xs font-semibold"
          >
            Browse Courses
          </button>
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
      {myEnrollments.map((item) => (
        <div
          key={item.id}
          className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col"
        >
          <CourseThumbnail
            thumbnail={item.course.thumbnail}
            category={item.course.category}
            className="h-36"
          />
          <div className="p-5 flex-1 flex flex-col">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-base font-bold text-navy leading-snug">
                {item.course.title}
              </h3>
              <StatusBadge status={item.status} />
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Instructor: <span className="font-medium text-navy">{item.trainer?.name}</span>
            </p>

            <div className="mt-4 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-600">
                  {item.completedModules}/{item.course.modules?.length || 0} Modules •{' '}
                  {item.completedLessonIds.length}/{item.totalLessons} Lessons
                </span>
                <span className="font-bold text-navy">{item.progress}%</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-golden rounded-full transition-all duration-300"
                  style={{ width: `${item.progress}%` }}
                />
              </div>
            </div>

            <button
              onClick={() => onOpenCourse(item.courseId)}
              className="mt-5 w-full py-2.5 rounded-xl bg-burnt hover:bg-burnt-dark text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              {item.progress === 100 ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Review Course
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  Continue Learning
                </>
              )}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
