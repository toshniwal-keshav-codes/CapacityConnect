import React, { useState } from 'react';
import { FileText, Video, Presentation, File, FolderOpen, ArrowRight } from 'lucide-react';
import { useData } from '../../context/DataContext';
import EmptyState from '../../components/EmptyState';

export default function TraineeLearningMaterials({ onOpenCourse }) {
  const { db, currentUser } = useData();
  const [courseFilter, setCourseFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  const enrolledIds = new Set(
    db.enrollments.filter((e) => e.traineeId === currentUser.id).map((e) => e.courseId)
  );
  const enrolledCourses = db.courses.filter((c) => enrolledIds.has(c.id));

  const materials = enrolledCourses.flatMap((c) =>
    (c.modules || []).flatMap((m) =>
      m.lessons.map((l) => ({
        ...l,
        courseId: c.id,
        courseTitle: c.title,
        moduleTitle: m.title,
      }))
    )
  );

  const filtered = materials.filter((m) => {
    const matchC = courseFilter === 'All' || m.courseId === courseFilter;
    const matchT = typeFilter === 'All' || m.type === typeFilter;
    return matchC && matchT;
  });

  const getIcon = (t) => {
    switch (t) {
      case 'video':
        return <Video className="w-4 h-4 text-burnt" />;
      case 'ppt':
        return <Presentation className="w-4 h-4 text-golden-dark" />;
      case 'pdf':
        return <FileText className="w-4 h-4 text-crimson" />;
      default:
        return <File className="w-4 h-4 text-navy" />;
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex flex-wrap items-center gap-3">
        <div>
          <h2 className="text-sm font-bold text-navy">Enrolled Learning Materials</h2>
          <p className="text-xs text-slate-500">
            Access PDFs, presentations, SOP docs, and video briefings from your enrolled courses.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 ml-auto">
          <select
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-navy"
          >
            <option value="All">All Enrolled Courses</option>
            {enrolledCourses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-navy"
          >
            <option value="All">All Formats</option>
            <option value="video">Video</option>
            <option value="pdf">PDF</option>
            <option value="ppt">PPT</option>
            <option value="doc">Document</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="No Learning Materials Found"
          description="Enroll in courses or adjust your format filter to view study materials."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((m) => (
            <div
              key={m.id}
              className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex items-start justify-between gap-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-beige-light flex items-center justify-center shrink-0">
                  {getIcon(m.type)}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-navy truncate">{m.title}</p>
                  <p className="text-xs text-burnt font-medium truncate">{m.courseTitle}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {m.moduleTitle} • <span className="uppercase">{m.type}</span> ({m.duration})
                  </p>
                </div>
              </div>
              <button
                onClick={() => onOpenCourse(m.courseId)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-navy hover:bg-navy-light text-white text-xs font-semibold shrink-0"
              >
                Open <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
