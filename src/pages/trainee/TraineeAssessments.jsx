import React, { useState, useEffect } from 'react';
import {
  Clock,
  Calendar,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Play,
  ClipboardCheck,
  RotateCcw,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';

export default function TraineeAssessments() {
  const { db, currentUser, submitAssessment } = useData();
  const toast = useToast();

  const enrolledCourseIds = new Set(
    db.enrollments.filter((e) => e.traineeId === currentUser.id).map((e) => e.courseId)
  );
  const myAssessments = db.assessments.filter(
    (a) => a.status === 'Published' && enrolledCourseIds.has(a.courseId)
  );

  // Active exam state
  const [activeAsmId, setActiveAsmId] = useState(null);
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [confirmSubmit, setConfirmSubmit] = useState(false);

  // Result / Review state
  const [reviewSubmission, setReviewSubmission] = useState(null);

  const activeAsm = myAssessments.find((a) => a.id === activeAsmId);

  useEffect(() => {
    if (!activeAsm) return;
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [activeAsm, secondsLeft]);

  const startAssessment = (asm) => {
    setActiveAsmId(asm.id);
    setQIndex(0);
    setAnswers({});
    setSecondsLeft((asm.timeLimit || 15) * 60);
    setReviewSubmission(null);
  };

  const handleConfirmSubmission = () => {
    if (!activeAsm) return;
    const elapsed = Math.max(
      1,
      Math.round(((activeAsm.timeLimit || 15) * 60 - secondsLeft) / 60)
    );
    const result = submitAssessment(activeAsm.id, currentUser.id, answers, elapsed);
    setActiveAsmId(null);
    setReviewSubmission({ submission: result, assessment: activeAsm });
    if (result.passed) {
      toast.success(`Congratulations! You passed with ${result.score}/${result.totalMarks} marks.`);
    } else {
      toast.warning(`Scored ${result.score}/${result.totalMarks}. Review answers below.`);
    }
  };

  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // 1. Active Quiz Runner UI
  if (activeAsm) {
    const questions = activeAsm.questions || [];
    const currentQ = questions[qIndex];
    const answeredCount = Object.keys(answers).length;

    return (
      <div className="max-w-4xl mx-auto space-y-5">
        {/* Quiz Header */}
        <div className="bg-navy text-white rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div>
            <p className="text-xs text-golden font-semibold uppercase tracking-wider">
              Online Assessment in Progress
            </p>
            <h2 className="text-lg font-extrabold mt-0.5">{activeAsm.title}</h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="px-3.5 py-2 rounded-xl bg-white/10 text-xs font-semibold">
              Answered: {answeredCount}/{questions.length}
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-burnt text-white text-xs font-bold inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              {formatTimer(secondsLeft)}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Question Card */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
            {currentQ ? (
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500 pb-3 border-b border-slate-100">
                  <span className="font-bold text-navy">
                    Question {qIndex + 1} of {questions.length}
                  </span>
                  <span className="font-semibold text-burnt">{currentQ.marks} Marks</span>
                </div>

                <h3 className="mt-4 text-base font-bold text-navy leading-relaxed">
                  {currentQ.text}
                </h3>

                <div className="mt-5 space-y-3">
                  {currentQ.options.map((opt, idx) => {
                    const selected = answers[currentQ.id] === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [currentQ.id]: idx }))
                        }
                        className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm transition-all flex items-center gap-3 ${
                          selected
                            ? 'bg-beige-light border-burnt text-navy font-semibold shadow-sm'
                            : 'bg-white border-slate-200 hover:border-navy/40 text-slate-700'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                            selected
                              ? 'bg-burnt text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500">No questions available.</p>
            )}

            <div className="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between">
              <button
                disabled={qIndex <= 0}
                onClick={() => setQIndex((i) => i - 1)}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-navy disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>

              {qIndex < questions.length - 1 ? (
                <button
                  onClick={() => setQIndex((i) => i + 1)}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-navy hover:bg-navy-light text-white text-xs font-semibold"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={() => setConfirmSubmit(true)}
                  className="px-5 py-2 rounded-xl bg-burnt hover:bg-burnt-dark text-white text-xs font-semibold"
                >
                  Submit Assessment
                </button>
              )}
            </div>
          </div>

          {/* Question Navigator */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 h-fit space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-navy">
              Question Navigator
            </h4>
            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const isAnswered = answers[q.id] !== undefined;
                const isCurrent = idx === qIndex;
                return (
                  <button
                    key={q.id}
                    onClick={() => setQIndex(idx)}
                    className={`h-9 rounded-lg text-xs font-bold border transition-colors ${
                      isCurrent
                        ? 'bg-navy text-white border-navy'
                        : isAnswered
                        ? 'bg-golden/30 text-navy border-golden'
                        : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <button
              onClick={() => setConfirmSubmit(true)}
              className="w-full py-2.5 rounded-xl bg-burnt hover:bg-burnt-dark text-white text-xs font-semibold"
            >
              Finish &amp; Submit
            </button>
          </div>
        </div>

        <ConfirmDialog
          isOpen={confirmSubmit}
          onClose={() => setConfirmSubmit(false)}
          onConfirm={handleConfirmSubmission}
          title="Submit Assessment?"
          message={`You have answered ${answeredCount} of ${questions.length} questions. Submit your answers for grading now?`}
          confirmText="Submit Answers"
          variant="primary"
        />
      </div>
    );
  }

  // 2. Post-submission / Answer Review UI
  if (reviewSubmission) {
    const { submission, assessment } = reviewSubmission;
    return (
      <div className="max-w-3xl mx-auto space-y-5">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${
                submission.passed
                  ? 'bg-emerald-50 text-emerald-600'
                  : 'bg-crimson/10 text-crimson'
              }`}
            >
              {submission.passed ? (
                <CheckCircle2 className="w-8 h-8" />
              ) : (
                <XCircle className="w-8 h-8" />
              )}
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Assessment Result
              </span>
              <h2 className="text-lg font-extrabold text-navy">{assessment.title}</h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Obtained Marks:{' '}
                <span className="font-bold text-navy">
                  {submission.score} / {submission.totalMarks}
                </span>{' '}
                (Passing: {assessment.passingMarks}) •{' '}
                <StatusBadge status={submission.passed ? 'Pass' : 'Fail'} />
              </p>
            </div>
          </div>

          <button
            onClick={() => setReviewSubmission(null)}
            className="px-4 py-2 rounded-xl bg-navy text-white text-xs font-semibold hover:bg-navy-light shrink-0"
          >
            Back to Assessments
          </button>
        </div>

        <div className="space-y-3">
          {assessment.questions.map((q, idx) => {
            const chosen = submission.answers[q.id];
            const isCorrect = chosen === q.correctIndex;
            return (
              <div
                key={q.id}
                className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold text-navy">
                    Q{idx + 1}. {q.text}
                  </p>
                  <StatusBadge status={isCorrect ? 'Pass' : 'Fail'} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {q.options.map((opt, oIdx) => {
                    const isAnswer = oIdx === q.correctIndex;
                    const isPicked = oIdx === chosen;
                    return (
                      <div
                        key={oIdx}
                        className={`px-3 py-2 rounded-lg border ${
                          isAnswer
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-semibold'
                            : isPicked
                            ? 'bg-crimson/10 border-crimson/30 text-crimson font-semibold'
                            : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                      >
                        {opt}
                        {isAnswer && ' ✓ (Correct)'}
                        {!isAnswer && isPicked && ' ✗ (Your Answer)'}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 3. Assessments List
  if (myAssessments.length === 0) {
    return (
      <EmptyState
        icon={ClipboardCheck}
        title="No Assessments Available"
        description="Enroll in a published course to view and attempt its assessments."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {myAssessments.map((asm) => {
        const course = db.courses.find((c) => c.id === asm.courseId);
        const mySubs = db.submissions.filter(
          (s) => s.assessmentId === asm.id && s.traineeId === currentUser.id
        );
        const latest = mySubs[0];
        const statusLabel = latest ? (latest.passed ? 'Passed' : 'Failed') : 'Pending';
        const canAttempt = !latest || asm.allowRetake;

        return (
          <div
            key={asm.id}
            className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-navy">{asm.title}</h3>
                  <p className="text-xs text-burnt font-semibold mt-0.5">{course?.title}</p>
                </div>
                <StatusBadge status={statusLabel} />
              </div>
              <p className="mt-2 text-xs text-slate-600">{asm.description}</p>

              <div className="mt-4 grid grid-cols-3 gap-2 bg-beige-light/40 p-3 rounded-xl text-xs">
                <div>
                  <span className="text-slate-500 block">Total / Pass</span>
                  <span className="font-bold text-navy">
                    {asm.totalMarks} / {asm.passingMarks}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Duration</span>
                  <span className="font-bold text-navy inline-flex items-center gap-1">
                    <Clock className="w-3 h-3 text-burnt" />
                    {asm.timeLimit} mins
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Deadline</span>
                  <span className="font-bold text-navy inline-flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-burnt" />
                    {asm.deadline}
                  </span>
                </div>
              </div>

              {latest && (
                <div className="mt-3 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs flex items-center justify-between">
                  <span className="text-slate-600">Latest Score:</span>
                  <span className="font-bold text-navy">
                    {latest.score} / {latest.totalMarks}
                  </span>
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
              {latest && (
                <button
                  onClick={() => setReviewSubmission({ submission: latest, assessment: asm })}
                  className="flex-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-navy text-xs font-semibold"
                >
                  View Review
                </button>
              )}
              {canAttempt ? (
                <button
                  onClick={() => startAssessment(asm)}
                  className="flex-1 py-2 rounded-xl bg-burnt hover:bg-burnt-dark text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                >
                  {latest ? (
                    <>
                      <RotateCcw className="w-3.5 h-3.5" /> Retake Assessment
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" /> Attempt Assessment
                    </>
                  )}
                </button>
              ) : (
                <span className="flex-1 text-center py-2 rounded-xl bg-slate-100 text-slate-500 text-xs font-medium">
                  Single Attempt Completed
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
