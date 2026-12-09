import React from 'react';

export default function StatCard({ title, value, subtitle, icon: Icon, accent = 'navy' }) {
  const accentStyles = {
    navy: 'bg-navy/10 text-navy',
    burnt: 'bg-burnt/15 text-burnt-dark',
    golden: 'bg-golden/25 text-navy',
    crimson: 'bg-crimson/10 text-crimson',
    emerald: 'bg-emerald-50 text-emerald-700',
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {title}
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-navy">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
        </div>
        {Icon && (
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
              accentStyles[accent] || accentStyles.navy
            }`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </div>
  );
}
