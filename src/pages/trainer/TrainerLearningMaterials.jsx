import React, { useState } from 'react';
import {
  Upload,
  FileText,
  Video,
  Presentation,
  File,
  Trash2,
  FolderOpen,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import EmptyState from '../../components/EmptyState';

export default function TrainerLearningMaterials() {
  const { db, currentUser, addMaterialToCourse, deleteMaterialFromCourse } = useData();
  const toast = useToast();

  const myCourses = db.courses.filter((c) => c.trainerId === currentUser.id);

  const [courseId, setCourseId] = useState(myCourses[0]?.id || '');
  const selectedCourse = myCourses.find((c) => c.id === courseId) || myCourses[0];

  const [moduleId, setModuleId] = useState(selectedCourse?.modules?.[0]?.id || '__new__');
  const [newModuleTitle, setNewModuleTitle] = useState('');
  const [title, setTitle] = useState('');
  const [type, setType] = useState('pdf');
  const [duration, setDuration] = useState('20 mins');
  const [url, setUrl] = useState('');
  const [content, setContent] = useState('');
  const [selectedFileName, setSelectedFileName] = useState('');

  const handleCourseChange = (nextCourseId) => {
    setCourseId(nextCourseId);
    const nextCourse = myCourses.find((c) => c.id === nextCourseId);
    setModuleId(nextCourse?.modules?.[0]?.id || '__new__');
  };

  const handleFilePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFileName(file.name);
    if (!title.trim()) setTitle(file.name.replace(/\.[^/.]+$/, ''));
    setUrl(`#uploaded/${file.name}`);
  };

  const handleUpload = (e) => {
    e.preventDefault();
    if (!selectedCourse) {
      toast.error('Please create or select a course first.');
      return;
    }
    if (!title.trim()) {
      toast.error('Material title is required.');
      return;
    }
    if (moduleId === '__new__' && !newModuleTitle.trim()) {
      toast.error('Please enter a name for the new module.');
      return;
    }
    addMaterialToCourse(selectedCourse.id, moduleId, newModuleTitle, {
      title: title.trim(),
      type,
      duration,
      url: url.trim() || `#material-${Date.now()}`,
      content: content.trim() || `Uploaded ${type.toUpperCase()} resource for ${selectedCourse.title}.`,
    });
    toast.success(`Added "${title.trim()}" to ${selectedCourse.title}`);
    setTitle('');
    setUrl('');
    setContent('');
    setNewModuleTitle('');
    setSelectedFileName('');
  };

  const getTypeIcon = (t) => {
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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Upload / Add Material Form */}
      <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 h-fit">
        <h3 className="text-base font-bold text-navy">Upload Learning Material</h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Add PDFs, PPTs, documents, or video links directly into a course module.
        </p>

        <form onSubmit={handleUpload} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-navy mb-1">Course</label>
            <select
              value={selectedCourse?.id || ''}
              onChange={(e) => handleCourseChange(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            >
              {myCourses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy mb-1">Module</label>
            <select
              value={moduleId}
              onChange={(e) => setModuleId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            >
              {(selectedCourse?.modules || []).map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title}
                </option>
              ))}
              <option value="__new__">+ Create New Module</option>
            </select>
          </div>

          {moduleId === '__new__' && (
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">
                New Module Title *
              </label>
              <input
                type="text"
                value={newModuleTitle}
                onChange={(e) => setNewModuleTitle(e.target.value)}
                placeholder="e.g., Module 3: Case Studies"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">Material Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              >
                <option value="pdf">PDF Document</option>
                <option value="ppt">PPT Presentation</option>
                <option value="video">Video Link</option>
                <option value="doc">Word / SOP Doc</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">Est. Duration</label>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="e.g., 25 mins"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy mb-1">Material Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Monsoon Trough Analysis Slides"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          {type === 'video' ? (
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">Video URL</label>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://youtube.com/..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">
                Select File (Simulated Upload)
              </label>
              <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-dashed border-slate-300 bg-beige-light/30 hover:bg-beige-light/60 cursor-pointer text-xs font-medium text-navy">
                <Upload className="w-4 h-4 text-burnt" />
                <span>{selectedFileName || `Choose ${type.toUpperCase()} file...`}</span>
                <input
                  type="file"
                  accept=".pdf,.ppt,.pptx,.doc,.docx"
                  onChange={handleFilePick}
                  className="hidden"
                />
              </label>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-navy mb-1">Summary / Notes</label>
            <textarea
              rows={2}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Brief overview for trainees..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-burnt hover:bg-burnt-dark text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <Upload className="w-4 h-4" />
            Add Material to Module
          </button>
        </form>
      </div>

      {/* Organized Materials List */}
      <div className="lg:col-span-7 space-y-4">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-navy">
              {selectedCourse ? selectedCourse.title : 'Course Materials'}
            </h3>
            <p className="text-xs text-slate-500">Organized by course module</p>
          </div>
          <FolderOpen className="w-5 h-5 text-burnt" />
        </div>

        {!selectedCourse || (selectedCourse.modules || []).length === 0 ? (
          <EmptyState
            icon={FolderOpen}
            title="No Modules Available"
            description="Upload your first material using the form to create a module."
          />
        ) : (
          selectedCourse.modules.map((mod) => (
            <div
              key={mod.id}
              className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden"
            >
              <div className="px-5 py-3 bg-beige-light/50 border-b border-slate-200 flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-navy">
                  {mod.title}
                </h4>
                <span className="text-xs font-semibold text-slate-500">
                  {mod.lessons.length} items
                </span>
              </div>
              <div className="divide-y divide-slate-100">
                {mod.lessons.length === 0 ? (
                  <p className="p-4 text-xs text-slate-400">No materials in this module.</p>
                ) : (
                  mod.lessons.map((les) => (
                    <div
                      key={les.id}
                      className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="mt-0.5">{getTypeIcon(les.type)}</div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-navy truncate">{les.title}</p>
                          <p className="text-xs text-slate-500 truncate">
                            <span className="uppercase font-semibold text-burnt">{les.type}</span> •{' '}
                            {les.duration}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          deleteMaterialFromCourse(selectedCourse.id, mod.id, les.id);
                          toast.info(`Removed "${les.title}"`);
                        }}
                        className="p-1.5 rounded-lg text-crimson hover:bg-crimson/10 shrink-0"
                        title="Delete material"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
