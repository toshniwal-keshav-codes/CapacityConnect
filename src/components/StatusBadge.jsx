import React from 'react';

const STATUS_MAP = {
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Published: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Pass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Passed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Pending: 'bg-golden/25 text-navy border-golden',
  Draft: 'bg-slate-100 text-slate-600 border-slate-200',
  'In Progress': 'bg-golden/25 text-navy border-golden',
  Unpublished: 'bg-amber-50 text-burnt-dark border-amber-200',
  Rejected: 'bg-crimson/10 text-crimson border-crimson/20',
  Fail: 'bg-crimson/10 text-crimson border-crimson/20',
  Failed: 'bg-crimson/10 text-crimson border-crimson/20',
  Urgent: 'bg-crimson/10 text-crimson border-crimson/20',
  Important: 'bg-burnt/15 text-burnt-dark border-burnt/30',
  Normal: 'bg-navy/10 text-navy border-navy/20',
};

export default function StatusBadge({ status }) {
  const cls = STATUS_MAP[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cls}`}
    >
      {status}
    </span>
  );
}
