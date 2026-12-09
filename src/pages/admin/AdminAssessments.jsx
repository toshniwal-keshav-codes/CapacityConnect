import React, { useState } from 'react';
import { ClipboardCheck, Eye, CheckCircle2, XCircle, Users } from 'lucide-react';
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
import { useData } from '../../context/DataContext';
import StatusBadge from '../../components/StatusBadge';
import StatCard from '../../components/StatCard';
import Modal from '../../components/Modal';

export default function AdminAssessments() {
  const { db } = useData();
  const [selectedAsm, setSelectedAsm] = useState(null);

  const totalSubmissions = db.submissions.length;
  const passedCount = db.submissions.filter((s) => s.passed).length;
  const failedCount = totalSubmissions - passedCount;
  const passRate = totalSubmissions > 0 ? Math.round((passedCount / totalSubmissions) * 100) : 0;

  const chartData = db.assessments.map((a) => {
    const subs = db.submissions.filter((s) => s.assessmentId === a.id);
    const passed = subs.filter((s) => s.passed).length;
    const failed = subs.length - passed;
    return {
      name: a.title.length > 20 ? `${a.title.slice(0, 20)}…` : a.title,
      Passed: passed,
      Failed: failed,
    };
  });

  const getResultsForAsm = (asmId) =>
    db.submissions
      .filter((s) => s.assessmentId === asmId)
      .map((s) => ({
        ...s,
        traineeName: db.users.find((u) => u.id === s.traineeId)?.name || 'Trainee',
      }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Assessments"
          value={db.assessments.length}
          icon={ClipboardCheck}
          accent="navy"
        />
        <StatCard
          title="Total Submissions"
          value={totalSubmissions}
          icon={Users}
          accent="burnt"
        />
        <StatCard
          title="Passed Attempts"
          value={passedCount}
          subtitle={`${passRate}% overall pass rate`}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Failed Attempts"
          value={failedCount}
          icon={XCircle}
          accent="crimson"
        />
      </div>

      {/* Pass / Fail Statistics Chart */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
        <h3 className="text-sm font-bold text-navy mb-1">Assessment Pass / Fail Statistics</h3>
        <p className="text-xs text-slate-500 mb-4">Participation and pass distribution across exams</p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="Passed" fill="#003049" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Failed" fill="#d62828" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Assessments Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-navy text-white text-xs uppercase tracking-wider">
                <th className="py-3.5 px-4 font-semibold">Assessment</th>
                <th className="py-3.5 px-4 font-semibold">Course</th>
                <th className="py-3.5 px-4 font-semibold">Passing / Total</th>
                <th className="py-3.5 px-4 font-semibold">Submissions</th>
                <th className="py-3.5 px-4 font-semibold">Pass Rate</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold text-right">Results</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {db.assessments.map((a) => {
                const course = db.courses.find((c) => c.id === a.courseId);
                const subs = db.submissions.filter((s) => s.assessmentId === a.id);
                const passed = subs.filter((s) => s.passed).length;
                const rate = subs.length > 0 ? Math.round((passed / subs.length) * 100) : 0;
                return (
                  <tr key={a.id} className="hover:bg-beige-light/25">
                    <td className="py-3 px-4 font-semibold text-navy">{a.title}</td>
                    <td className="py-3 px-4 text-xs text-slate-600">{course?.title}</td>
                    <td className="py-3 px-4 text-xs font-medium text-navy">
                      {a.passingMarks} / {a.totalMarks}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700">{subs.length}</td>
                    <td className="py-3 px-4 text-xs font-bold text-navy">{rate}%</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={a.status} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setSelectedAsm(a)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-navy text-xs font-semibold"
                      >
                        <Eye className="w-3.5 h-3.5" /> View Results
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Results Modal */}
      <Modal
        isOpen={Boolean(selectedAsm)}
        onClose={() => setSelectedAsm(null)}
        title={selectedAsm?.title || 'Assessment Results'}
        subtitle={`Passing Score: ${selectedAsm?.passingMarks}/${selectedAsm?.totalMarks}`}
      >
        {selectedAsm && (
          <div className="space-y-3">
            {getResultsForAsm(selectedAsm.id).length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-6">
                No trainee submissions recorded for this assessment yet.
              </p>
            ) : (
              getResultsForAsm(selectedAsm.id).map((res) => (
                <div
                  key={res.id}
                  className="flex items-center justify-between p-3 rounded-xl border border-slate-200 text-xs"
                >
                  <div>
                    <p className="font-bold text-navy">{res.traineeName}</p>
                    <p className="text-slate-500">
                      Submitted: {res.submittedAt.slice(0, 10)} • Time: {res.timeTakenMinutes}m
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-navy">
                      {res.score} / {res.totalMarks}
                    </span>
                    <StatusBadge status={res.passed ? 'Pass' : 'Fail'} />
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
