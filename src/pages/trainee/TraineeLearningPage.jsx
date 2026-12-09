import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  ChevronLeft,
  ChevronRight,
  Video,
  FileText,
  Presentation,
  File,
  PlayCircle,
  Download,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';

export default function TraineeLearningPage({ courseId, onBack, onGoAssessments }) {
  const { db, currentUser, toggleLessonComplete, recordCourseAccess } = useData();
  const toast = useToast();

  const course = db.courses.find((c) => c.id === courseId);
  const enrollment = db.enrollments.find(
    (e) => e.traineeId === currentUser.id && e.courseId === courseId
  );

  const flatLessons = (course?.modules || []).flatMap((m) =>
    m.lessons.map((l) => ({ ...l, moduleTitle: m.title }))
  );

  const [activeLessonId, setActiveLessonId] = useState(flatLessons[0]?.id || null);

  useEffect(() => {
    if (courseId && currentUser?.id) {
      recordCourseAccess(currentUser.id, courseId);
    }
  }, [courseId, currentUser?.id]);

  if (!course || !enrollment) {
    return (
      <div className="bg-white rounded-xl p-8 text-center">
        <p className="text-sm text-slate-600">Course enrollment not found.</p>
        <button
          onClick={onBack}
          className="mt-4 px-4 py-2 rounded-xl bg-navy text-white text-xs font-semibold"
        >
          Back to My Learning
        </button>
      </div>
    );
  }

  const activeIdx = Math.max(
    0,
    flatLessons.findIndex((l) => l.id === activeLessonId)
  );
  const activeLesson = flatLessons[activeIdx] || flatLessons[0];
  const isCompleted = activeLesson
    ? enrollment.completedLessonIds.includes(activeLesson.id)
    : false;

  const handleMarkCompleted = () => {
    if (!activeLesson) return;
    toggleLessonComplete(currentUser.id, course.id, activeLesson.id);
    toast.success(
      isCompleted
        ? `Marked "${activeLesson.title}" as incomplete.`
        : `Completed "${activeLesson.title}"!`
    );
  };

  const getTypeBadge = (type) => {
    switch (type) {
      case 'video':
        return { label: 'Video Session', Icon: Video };
      case 'pdf':
        return { label: 'PDF Manual', Icon: FileText };
      case 'ppt':
        return { label: 'Presentation Slides', Icon: Presentation };
      default:
        return { label: 'Document / SOP', Icon: File };
    }
  };

  const meta = activeLesson ? getTypeBadge(activeLesson.type) : null;

  return (
    <div className="space-y-4">
      {/* Top Course Header Bar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-navy text-xs font-semibold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            My Learning
          </button>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-navy">{course.title}</h2>
            <p className="text-xs text-slate-500">
              {enrollment.completedLessonIds.length} of {flatLessons.length} lessons completed
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 min-w-[200px]">
          <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-golden rounded-full transition-all duration-300"
              style={{ width: `${enrollment.progress}%` }}
            />
          </div>
          <span className="text-xs font-extrabold text-navy">{enrollment.progress}%</span>
          {enrollment.progress === 100 && (
            <button
              onClick={onGoAssessments}
              className="px-3 py-1.5 rounded-lg bg-burnt text-white text-xs font-semibold hover:bg-burnt-dark"
            >
              Take Assessment
            </button>
          )}
        </div>
      </div>

      {/* Main Split Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Sidebar: Modules & Lessons */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden h-fit">
          <div className="px-4 py-3 bg-navy text-white">
            <h3 className="text-xs font-bold uppercase tracking-wider">Course Curriculum</h3>
          </div>
          <div className="divide-y divide-slate-100 max-h-[65vh] overflow-y-auto">
            {(course.modules || []).map((mod) => (
              <div key={mod.id} className="p-3.5">
                <p className="text-xs font-bold text-navy mb-2">{mod.title}</p>
                <div className="space-y-1.5">
                  {mod.lessons.map((les) => {
                    const done = enrollment.completedLessonIds.includes(les.id);
                    const isActive = activeLesson?.id === les.id;
                    return (
                      <button
                        key={les.id}
                        onClick={() => setActiveLessonId(les.id)}
                        className={`w-full text-left px-3 py-2.5 rounded-xl flex items-start gap-2.5 text-xs transition-colors ${
                          isActive
                            ? 'bg-beige-light border border-golden text-navy font-semibold'
                            : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate">{les.title}</p>
                          <p className="text-[10px] text-slate-400 uppercase mt-0.5">
                            {les.type} • {les.duration}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Main Content Viewer */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
          {activeLesson ? (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-burnt">
                    {activeLesson.moduleTitle}
                  </span>
                  <h3 className="text-lg font-extrabold text-navy mt-0.5">
                    {activeLesson.title}
                  </h3>
                </div>
                {meta && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-beige-light text-navy text-xs font-semibold">
                    <meta.Icon className="w-3.5 h-3.5 text-burnt" />
                    {meta.label} • {activeLesson.duration}
                  </span>
                )}
              </div>

              {/* Media / Resource Area */}
              <div className="mt-5">
                {activeLesson.type === 'video' ? (
                  <div className="rounded-2xl bg-navy text-white p-8 flex flex-col items-center justify-center text-center min-h-[240px]">
                    <div className="w-16 h-16 rounded-full bg-burnt flex items-center justify-center shadow-lg mb-4">
                      <PlayCircle className="w-9 h-9 text-white" />
                    </div>
                    <h4 className="text-base font-bold">{activeLesson.title}</h4>
                    <p className="text-xs text-beige/80 mt-1 max-w-md">
                      Interactive Training Video Module ({activeLesson.duration})
                    </p>
                    {activeLesson.url && !activeLesson.url.startsWith('#') && (
                      <a
                        href={activeLesson.url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-4 px-4 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold text-golden"
                      >
                        Open Video Link
                      </a>
                    )}
                  </div>
                ) : (
                  <div className="rounded-2xl bg-beige-light/45 border border-beige p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-navy text-golden flex items-center justify-center shrink-0">
                        {meta && <meta.Icon className="w-7 h-7" />}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-navy">{activeLesson.title}</p>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Reference: <span className="font-mono">{activeLesson.url}</span>
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        toast.info(`Opened "${activeLesson.title}" (${activeLesson.type.toUpperCase()} preview)`)
                      }
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy hover:bg-navy-light text-white text-xs font-semibold shrink-0"
                    >
                      <Download className="w-4 h-4 text-golden" />
                      Download Resource
                    </button>
                  </div>
                )}

                <div className="mt-5 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                    Lesson Notes &amp; Key Takeaways
                  </h4>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {activeLesson.content ||
                      'Study the attached training material carefully and mark this lesson completed once finished.'}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">No lessons found in this course yet.</p>
          )}

          {/* Bottom Controls */}
          {activeLesson && (
            <div className="mt-8 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  disabled={activeIdx <= 0}
                  onClick={() => setActiveLessonId(flatLessons[activeIdx - 1].id)}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-navy disabled:opacity-40 hover:bg-slate-50"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </button>
                <button
                  disabled={activeIdx >= flatLessons.length - 1}
                  onClick={() => setActiveLessonId(flatLessons[activeIdx + 1].id)}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-navy disabled:opacity-40 hover:bg-slate-50"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <button
                onClick={handleMarkCompleted}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                  isCompleted
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : 'bg-burnt hover:bg-burnt-dark text-white'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {isCompleted ? 'Completed ✓' : 'Mark as Completed'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
