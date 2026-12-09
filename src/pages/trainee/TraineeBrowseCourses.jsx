import React, { useState, useMemo } from 'react';
import { Search, Clock, Users, CheckCircle2, ArrowRight } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { COURSE_CATEGORIES } from '../../data/seedData';
import CourseThumbnail from '../../components/CourseThumbnail';
import EmptyState from '../../components/EmptyState';

export default function TraineeBrowseCourses({ onOpenCourse }) {
  const { db, currentUser, enrollCourse } = useData();
  const toast = useToast();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sortBy, setSortBy] = useState('popular');

  const enrolledIds = new Set(
    db.enrollments.filter((e) => e.traineeId === currentUser.id).map((e) => e.courseId)
  );

  const courses = useMemo(() => {
    const published = db.courses.filter((c) => c.status === 'Published');
    const filtered = published.filter((c) => {
      const q = search.toLowerCase();
      const matchQ =
        c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q);
      const matchCat = category === 'All' || c.category === category;
      return matchQ && matchCat;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'newest') return (b.createdAt || '').localeCompare(a.createdAt || '');
      const countA = db.enrollments.filter((e) => e.courseId === a.id).length;
      const countB = db.enrollments.filter((e) => e.courseId === b.id).length;
      return countB - countA;
    });
  }, [db.courses, db.enrollments, search, category, sortBy]);

  const handleEnroll = (course) => {
    const res = enrollCourse(currentUser.id, course.id);
    if (!res.ok) {
      toast.warning(res.error);
      return;
    }
    toast.success(`Successfully enrolled in "${course.title}"!`);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses by title or topic..."
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-burnt/40 focus:border-burnt"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium text-navy"
        >
          <option value="All">All Categories</option>
          {COURSE_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium text-navy"
        >
          <option value="popular">Sort: Most Popular</option>
          <option value="newest">Sort: Newest</option>
          <option value="title">Sort: Title (A-Z)</option>
        </select>
      </div>

      {courses.length === 0 ? (
        <EmptyState
          title="No Courses Match Your Search"
          description="Try selecting a different category or clearing your search query."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {courses.map((course) => {
            const trainer = db.users.find((u) => u.id === course.trainerId);
            const isEnrolled = enrolledIds.has(course.id);
            const enrolledCount = db.enrollments.filter((e) => e.courseId === course.id).length;

            return (
              <div
                key={course.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow"
              >
                <CourseThumbnail thumbnail={course.thumbnail} category={course.category} />
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="text-base font-bold text-navy">{course.title}</h3>
                  <p className="mt-2 text-xs text-slate-600 line-clamp-3 flex-1">
                    {course.description}
                  </p>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span className="font-medium text-navy">{trainer?.name || 'Trainer'}</span>
                    <span className="inline-flex items-center gap-3">
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-navy" /> {enrolledCount}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-burnt" /> {course.duration}
                      </span>
                    </span>
                  </div>

                  <div className="mt-4">
                    {isEnrolled ? (
                      <button
                        onClick={() => onOpenCourse(course.id)}
                        className="w-full py-2.5 rounded-xl bg-navy hover:bg-navy-light text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <CheckCircle2 className="w-4 h-4 text-golden" />
                        Enrolled • Continue Learning
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        onClick={() => handleEnroll(course)}
                        className="w-full py-2.5 rounded-xl bg-burnt hover:bg-burnt-dark text-white text-xs font-semibold transition-colors"
                      >
                        Enroll in Course
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
