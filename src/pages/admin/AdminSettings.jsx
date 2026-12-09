import React, { useState } from 'react';
import { Save, RotateCcw } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import ConfirmDialog from '../../components/ConfirmDialog';

export default function AdminSettings() {
  const { db, updateSettings, resetDemoData } = useData();
  const toast = useToast();

  const [form, setForm] = useState({ ...db.settings });
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    updateSettings(form);
    toast.success('Portal settings saved.');
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h3 className="text-base font-bold text-navy">Portal Configuration</h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Manage Capacity Connect institutional defaults and registration policies.
        </p>

        <form onSubmit={handleSave} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">Portal Name</label>
              <input
                type="text"
                value={form.portalName}
                onChange={(e) => setForm({ ...form, portalName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">Support Email</label>
              <input
                type="email"
                value={form.supportEmail}
                onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy mb-1">Organization</label>
            <input
              type="text"
              value={form.organization}
              onChange={(e) => setForm({ ...form, organization: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">
                Default Passing Threshold (%)
              </label>
              <input
                type="number"
                min={30}
                max={100}
                value={form.defaultPassingPercentage}
                onChange={(e) =>
                  setForm({ ...form, defaultPassingPercentage: Number(e.target.value) })
                }
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy mb-1">
                Certificate ID Prefix
              </label>
              <input
                type="text"
                value={form.certificatePrefix}
                onChange={(e) => setForm({ ...form, certificatePrefix: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-mono"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs text-slate-700 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(form.autoApproveRegistrations)}
              onChange={(e) =>
                setForm({ ...form, autoApproveRegistrations: e.target.checked })
              }
              className="rounded border-slate-300 text-burnt focus:ring-burnt"
            />
            Automatically approve new user registrations (uncheck to require Admin verification)
          </label>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-burnt hover:bg-burnt-dark text-white text-sm font-semibold"
            >
              <Save className="w-4 h-4" />
              Save Settings
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-xl border border-crimson/30 shadow-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-crimson">Reset Demo Database</h4>
          <p className="text-xs text-slate-600 mt-0.5">
            Restore all users, courses, enrollments, assessments, and certificates to initial seed data.
          </p>
        </div>
        <button
          onClick={() => setConfirmReset(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-crimson hover:bg-crimson-dark text-white text-xs font-semibold shrink-0"
        >
          <RotateCcw className="w-4 h-4" />
          Reset Data
        </button>
      </div>

      <ConfirmDialog
        isOpen={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={() => {
          resetDemoData();
          toast.info('Demo database restored to initial state.');
        }}
        title="Reset All Portal Data?"
        message="This will clear any newly created courses, registrations, and assessment submissions in localStorage and restore the default dataset."
        confirmText="Reset Now"
      />
    </div>
  );
}
