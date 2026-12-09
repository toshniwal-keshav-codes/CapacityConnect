import React from 'react';
import { GraduationCap } from 'lucide-react';

export default function BrandLogo({ dark = false, compact = false }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${
          dark ? 'bg-burnt text-white' : 'bg-navy text-golden'
        }`}
      >
        <GraduationCap className="w-5 h-5" />
      </div>
      {!compact && (
        <div className="leading-tight">
          <span
            className={`block text-sm font-extrabold tracking-wide ${
              dark ? 'text-white' : 'text-navy'
            }`}
          >
            CAPACITY CONNECT
          </span>
          <span
            className={`block text-[10px] font-medium tracking-wider uppercase ${
              dark ? 'text-beige/80' : 'text-slate-500'
            }`}
          >
            Digital LMS Portal
          </span>
        </div>
      )}
    </div>
  );
}
