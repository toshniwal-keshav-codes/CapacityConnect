import React, { useState } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  Globe,
  Clock,
  HelpCircle,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';

export default function TrainerAssessments() {
  const { db, currentUser, createAssessment, updateAssessment, deleteAssessment } = useData();
  const toast = useToast();

  const myCourses = db.courses.filter((c) => c.trainerId === currentUser.id);
  const myCourseIds = new Set(myCourses.map((c) => c.id));
  const myAssessments = db.assessments.filter(
    (a) => a.trainerId === currentUser.id || myCourseIds.has(a.courseId)
  );

  const [createOpen, setCreateOpen] = useState(false);
  const [manageQuestionsAsmId, setManageQuestionsAsmId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [asmForm, setAsmForm] = useState({
    title: '',
    courseId: myCourses[0]?.id || '',
    description: '',
    totalMarks: 30,
    passingMarks: 18,
    timeLimit: 20,
    deadline: '2027-01-15',
    allowRetake: true,
    status: 'Published',
  });

  // Question builder state
  const [qEditId, setQEditId] = useState(null);
  const [qForm, setQForm] = useState({
    text: '',
    options: ['', '', '', ''],
    correctIndex: 0,
    marks: 10,
  });

  const activeQuestionsAsm = myAssessments.find((a) => a.id === manageQuestionsAsmId);

  const handleCreateAsm = (e) => {
    e.preventDefault();
    if (!asmForm.title.trim() || !asmForm.courseId) {
      toast.error('Please enter assessment title and select a course.');
      return;
    }
    const created = createAssessment({
      ...asmForm,
      trainerId: currentUser.id,
      questions: [
        {
          id: `q-${Date.now()}`,
          text: 'Sample Question 1: Edit or replace this MCQ in the question builder.',
          options: ['Option A', 'Option B', 'Option C', 'Option D'],
          correctIndex: 0,
          marks: 10,
        },
      ],
    });
    toast.success(`Created assessment "${created.title}". Add your MCQs now.`);
    setCreateOpen(false);
    setManageQuestionsAsmId(created.id);
  };

  const handleSaveQuestion = (e) => {
    e.preventDefault();
    if (!qForm.text.trim() || qForm.options.some((o) => !o.trim())) {
      toast.error('Please enter question text and all 4 options.');
      return;
    }
    const existing = activeQuestionsAsm.questions || [];
    let nextQuestions;
    if (qEditId) {
      nextQuestions = existing.map((q) =>
        q.id === qEditId ? { ...qForm, id: qEditId } : q
      );
      toast.success('Question updated.');
    } else {
      nextQuestions = [...existing, { ...qForm, id: `q-${Date.now()}` }];
      toast.success('MCQ question added.');
    }
    const totalMarks = nextQuestions.reduce((acc, q) => acc + (Number(q.marks) || 10), 0);
    updateAssessment(activeQuestionsAsm.id, { questions: nextQuestions, totalMarks });
    setQEditId(null);
    setQForm({ text: '', options: ['', '', '', ''], correctIndex: 0, marks: 10 });
  };

  const handleDeleteQuestion = (qId) => {
    const nextQuestions = activeQuestionsAsm.questions.filter((q) => q.id !== qId);
    const totalMarks = nextQuestions.reduce((acc, q) => acc + (Number(q.marks) || 10), 0);
    updateAssessment(activeQuestionsAsm.id, { questions: nextQuestions, totalMarks });
    toast.info('Question removed.');
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-navy">Assessment Management</h2>
          <p className="text-xs text-slate-500">
            Create MCQ assessments, manage question banks, and publish to enrolled trainees.
          </p>
        </div>
        <button
          onClick={() => {
            setAsmForm({
              title: '',
              courseId: myCourses[0]?.id || '',
              description: '',
              totalMarks: 30,
              passingMarks: 18,
              timeLimit: 20,
              deadline: '2027-01-15',
              allowRetake: true,
              status: 'Published',
            });
            setCreateOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-burnt hover:bg-burnt-dark text-white text-xs font-semibold"
        >
          <Plus className="w-4 h-4" />
          Create Assessment
        </button>
      </div>

      {myAssessments.length === 0 ? (
        <EmptyState
          title="No Assessments Created"
          description="Create an online MCQ assessment for any of your courses."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {myAssessments.map((a) => {
            const course = db.courses.find((c) => c.id === a.courseId);
            const subCount = db.submissions.filter((s) => s.assessmentId === a.id).length;
            return (
              <div
                key={a.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-navy">{a.title}</h3>
                      <p className="text-xs text-burnt font-semibold mt-0.5">{course?.title}</p>
                    </div>
                    <StatusBadge status={a.status} />
                  </div>
                  <p className="mt-2 text-xs text-slate-600">{a.description}</p>

                  <div className="mt-4 grid grid-cols-3 gap-2 text-xs bg-beige-light/40 p-3 rounded-xl">
                    <div>
                      <span className="text-slate-500 block">Marks</span>
                      <span className="font-bold text-navy">
                        {a.passingMarks}/{a.totalMarks} pass
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Questions</span>
                      <span className="font-bold text-navy">{a.questions.length} MCQs</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Time / Submits</span>
                      <span className="font-bold text-navy inline-flex items-center gap-1">
                        <Clock className="w-3 h-3 text-burnt" />
                        {a.timeLimit}m • {subCount}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => {
                      setManageQuestionsAsmId(a.id);
                      setQEditId(null);
                      setQForm({
                        text: '',
                        options: ['', '', '', ''],
                        correctIndex: 0,
                        marks: 10,
                      });
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-navy hover:bg-navy-light text-white text-xs font-semibold"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    Questions ({a.questions.length})
                  </button>
                  <button
                    onClick={() => {
                      const next = a.status === 'Published' ? 'Draft' : 'Published';
                      updateAssessment(a.id, { status: next });
                      toast.info(`Assessment status set to ${next}`);
                    }}
                    className="px-3 py-2 rounded-lg bg-beige-light hover:bg-beige text-navy text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    {a.status === 'Published' ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    onClick={() => setDeleteTarget(a)}
                    className="p-2 rounded-lg text-crimson hover:bg-crimson/10"
                    title="Delete assessment"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Assessment Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create New Assessment"
      >
        <form onSubmit={handleCreateAsm} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-navy mb-1">Assessment Title *</label>
            <input
              type="text"
              value={asmForm.title}
              onChange={(e) => setAsmForm({ ...asmForm, title: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy mb-1">Course *</label>
            <select
              value={asmForm.courseId}
              onChange={(e) => setAsmForm({ ...asmForm, courseId: e.target.value })}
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
            <label className="block text-xs font-semibold text-navy mb-1">Description</label>
            <textarea
              rows={2}
              value={asmForm.description}
              onChange={(e) => setAsmForm({ ...asmForm, description: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">Total Marks</label>
              <input
                type="number"
                value={asmForm.totalMarks}
                onChange={(e) => setAsmForm({ ...asmForm, totalMarks: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">Passing Marks</label>
              <input
                type="number"
                value={asmForm.passingMarks}
                onChange={(e) => setAsmForm({ ...asmForm, passingMarks: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">Time (mins)</label>
              <input
                type="number"
                value={asmForm.timeLimit}
                onChange={(e) => setAsmForm({ ...asmForm, timeLimit: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">Deadline</label>
              <input
                type="date"
                value={asmForm.deadline}
                onChange={(e) => setAsmForm({ ...asmForm, deadline: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={asmForm.allowRetake}
              onChange={(e) => setAsmForm({ ...asmForm, allowRetake: e.target.checked })}
              className="rounded border-slate-300 text-burnt"
            />
            Allow trainees to retake this assessment
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-4 py-2 rounded-lg text-sm bg-slate-100 text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-burnt text-white hover:bg-burnt-dark"
            >
              Create &amp; Add Questions
            </button>
          </div>
        </form>
      </Modal>

      {/* MCQ Question Builder Modal */}
      <Modal
        isOpen={Boolean(activeQuestionsAsm)}
        onClose={() => setManageQuestionsAsmId(null)}
        title={`Question Bank — ${activeQuestionsAsm?.title || ''}`}
        subtitle={`Total Marks: ${activeQuestionsAsm?.totalMarks || 0} • Passing: ${
          activeQuestionsAsm?.passingMarks || 0
        }`}
        maxWidth="max-w-3xl"
      >
        {activeQuestionsAsm && (
          <div className="space-y-6">
            {/* Existing Questions */}
            <div className="space-y-3">
              {activeQuestionsAsm.questions.map((q, idx) => (
                <div
                  key={q.id}
                  className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs font-bold text-navy">
                      Q{idx + 1}. {q.text}{' '}
                      <span className="text-burnt font-semibold">({q.marks} marks)</span>
                    </p>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => {
                          setQEditId(q.id);
                          setQForm({
                            text: q.text,
                            options: [...q.options],
                            correctIndex: q.correctIndex,
                            marks: q.marks,
                          });
                        }}
                        className="p-1 text-burnt hover:bg-burnt/10 rounded"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteQuestion(q.id)}
                        className="p-1 text-crimson hover:bg-crimson/10 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                    {q.options.map((opt, oIdx) => (
                      <div
                        key={oIdx}
                        className={`px-2.5 py-1.5 rounded-lg border flex items-center gap-1.5 ${
                          oIdx === q.correctIndex
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-semibold'
                            : 'bg-white border-slate-200 text-slate-600'
                        }`}
                      >
                        {oIdx === q.correctIndex && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        )}
                        <span>{opt}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Add / Edit Question Form */}
            <form
              onSubmit={handleSaveQuestion}
              className="p-4 rounded-xl border border-beige bg-beige-light/40 space-y-3"
            >
              <h4 className="text-xs font-bold uppercase tracking-wider text-navy">
                {qEditId ? 'Edit MCQ Question' : 'Add New MCQ Question'}
              </h4>
              <input
                type="text"
                value={qForm.text}
                onChange={(e) => setQForm({ ...qForm, text: e.target.value })}
                placeholder="Enter question prompt..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {qForm.options.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="correctOpt"
                      checked={qForm.correctIndex === idx}
                      onChange={() => setQForm({ ...qForm, correctIndex: idx })}
                      title="Mark as correct answer"
                      className="text-burnt focus:ring-burnt"
                    />
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => {
                        const next = [...qForm.options];
                        next[idx] = e.target.value;
                        setQForm({ ...qForm, options: next });
                      }}
                      placeholder={`Option ${idx + 1}`}
                      className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                    />
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-navy">Marks:</span>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={qForm.marks}
                    onChange={(e) => setQForm({ ...qForm, marks: Number(e.target.value) })}
                    className="w-20 px-2.5 py-1 rounded-lg border border-slate-300 bg-white"
                  />
                </div>
                <div className="flex items-center gap-2">
                  {qEditId && (
                    <button
                      type="button"
                      onClick={() => {
                        setQEditId(null);
                        setQForm({
                          text: '',
                          options: ['', '', '', ''],
                          correctIndex: 0,
                          marks: 10,
                        });
                      }}
                      className="px-3 py-1.5 rounded-lg text-xs bg-slate-200 text-slate-700"
                    >
                      Cancel Edit
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-burnt hover:bg-burnt-dark text-white"
                  >
                    {qEditId ? 'Update Question' : 'Add Question'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          deleteAssessment(deleteTarget.id);
          toast.success('Assessment deleted.');
        }}
        title="Delete Assessment"
        message={`Delete "${deleteTarget?.title}" and all associated trainee submissions?`}
        confirmText="Delete"
      />
    </div>
  );
}
