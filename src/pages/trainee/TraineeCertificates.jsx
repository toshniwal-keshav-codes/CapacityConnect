import React, { useState } from 'react';
import { Award, Download, Eye, CheckCircle2, Lock, Printer } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import BrandLogo from '../../components/BrandLogo';
import Modal from '../../components/Modal';
import EmptyState from '../../components/EmptyState';

export default function TraineeCertificates() {
  const { db, currentUser } = useData();
  const toast = useToast();
  const [previewCert, setPreviewCert] = useState(null);

  const myCerts = db.certificates
    .filter((c) => c.traineeId === currentUser.id)
    .map((c) => ({
      ...c,
      course: db.courses.find((crs) => crs.id === c.courseId),
    }))
    .filter((c) => c.course);

  const certifiedCourseIds = new Set(myCerts.map((c) => c.courseId));

  // Pending courses eligibility check
  const pendingEnrollments = db.enrollments
    .filter((e) => e.traineeId === currentUser.id && !certifiedCourseIds.has(e.courseId))
    .map((e) => {
      const course = db.courses.find((c) => c.id === e.courseId);
      const publishedAsms = db.assessments.filter(
        (a) => a.courseId === e.courseId && a.status === 'Published'
      );
      const passedAsm =
        publishedAsms.length === 0 ||
        db.submissions.some(
          (s) =>
            s.traineeId === currentUser.id &&
            s.courseId === e.courseId &&
            s.passed &&
            publishedAsms.some((a) => a.id === s.assessmentId)
        );
      return { ...e, course, passedAsm, hasAsm: publishedAsms.length > 0 };
    })
    .filter((e) => e.course);

  const handlePrintDownload = () => {
    toast.info('Opening print dialog — select "Save as PDF" to download your certificate.');
    setTimeout(() => window.print(), 200);
  };

  return (
    <div className="space-y-6">
      {myCerts.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No Certificates Earned Yet"
          description="Complete 100% of a course's lessons and pass its assessment to automatically earn your Capacity Connect certificate."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {myCerts.map((cert) => (
            <div
              key={cert.id}
              className="bg-white rounded-2xl border-2 border-golden/70 shadow-sm p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-navy text-golden flex items-center justify-center shrink-0">
                    <Award className="w-6 h-6" />
                  </div>
                  <span className="px-3 py-1 rounded-full bg-beige-light text-navy font-mono text-[11px] font-bold">
                    {cert.id}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-extrabold text-navy">
                  {cert.course.title}
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  Awarded to <strong className="text-navy">{currentUser.name}</strong> • Issued on{' '}
                  {cert.issuedAt}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2.5">
                <button
                  onClick={() => setPreviewCert(cert)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-navy hover:bg-navy-light text-white text-xs font-semibold"
                >
                  <Eye className="w-4 h-4" />
                  View Certificate
                </button>
                <button
                  onClick={() => {
                    setPreviewCert(cert);
                    setTimeout(() => window.print(), 350);
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-burnt hover:bg-burnt-dark text-white text-xs font-semibold"
                >
                  <Download className="w-4 h-4" />
                  Download Certificate
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Eligibility Tracker for In-Progress Courses */}
      {pendingEnrollments.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
          <h3 className="text-sm font-bold text-navy">Upcoming Certificate Eligibility</h3>
          <p className="text-xs text-slate-500">
            Certificates are automatically unlocked when both lesson completion (100%) and course assessment passing requirements are satisfied.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            {pendingEnrollments.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-beige-light/35 border border-beige space-y-2 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-navy">{item.course.title}</span>
                  <Lock className="w-4 h-4 text-slate-400" />
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2
                    className={`w-4 h-4 ${
                      item.progress === 100 ? 'text-emerald-600' : 'text-slate-300'
                    }`}
                  />
                  <span>Lessons Completed: {item.progress}% / 100%</span>
                </div>
                {item.hasAsm && (
                  <div className="flex items-center gap-2">
                    <CheckCircle2
                      className={`w-4 h-4 ${
                        item.passedAsm ? 'text-emerald-600' : 'text-slate-300'
                      }`}
                    />
                    <span>
                      Course Assessment: {item.passedAsm ? 'Passed' : 'Pending / Pass Required'}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Printable Certificate Modal */}
      <Modal
        isOpen={Boolean(previewCert)}
        onClose={() => setPreviewCert(null)}
        title="Official Digital Certificate"
        subtitle={`Certificate ID: ${previewCert?.id || ''}`}
        maxWidth="max-w-3xl"
      >
        {previewCert && (
          <div className="space-y-5">
            <div className="certificate-print-area bg-white border-8 border-double border-navy p-8 sm:p-10 rounded-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-36 h-36 bg-golden/20 rounded-bl-full" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-beige/60 rounded-tr-full" />

              <div className="relative z-10 text-center space-y-5">
                <div className="flex justify-center">
                  <BrandLogo />
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.25em] text-burnt">
                    Certificate of Completion
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {db.settings?.organization || 'Capacity Connect Portal (SIH26075)'}
                  </p>
                </div>

                <div className="py-2">
                  <p className="text-xs text-slate-500 uppercase tracking-wider">
                    This is to certify that
                  </p>
                  <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-navy">
                    {currentUser.name}
                  </h2>
                  <p className="text-xs text-slate-600 mt-1">
                    Employee ID: <span className="font-mono font-semibold">{currentUser.employeeId}</span> •{' '}
                    {currentUser.department}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-600">
                    has successfully completed all training modules and passed the evaluation for
                  </p>
                  <h3 className="mt-2 text-xl font-bold text-burnt-dark">
                    {previewCert.course.title}
                  </h3>
                </div>

                <div className="pt-6 mt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs text-left">
                  <div>
                    <span className="text-slate-400 block">Completion Date</span>
                    <span className="font-bold text-navy">{previewCert.issuedAt}</span>
                  </div>
                  <div className="text-center">
                    <span className="text-slate-400 block">Certificate ID</span>
                    <span className="font-mono font-bold text-navy">{previewCert.id}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 block">Authorized Signatory</span>
                    <span className="font-bold text-navy">Director, Capacity Connect</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setPreviewCert(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
              >
                Close
              </button>
              <button
                onClick={handlePrintDownload}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-burnt hover:bg-burnt-dark text-white text-xs font-semibold"
              >
                <Printer className="w-4 h-4" />
                Download / Print Certificate
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
