import React, { useState } from 'react';
import { Megaphone, Calendar, User } from 'lucide-react';
import { useData } from '../context/DataContext';
import StatusBadge from './StatusBadge';
import EmptyState from './EmptyState';

export default function AnnouncementsFeed({ role }) {
  const { db } = useData();
  const [priorityFilter, setPriorityFilter] = useState('All');

  const items = db.announcements.filter((a) => {
    if (a.status !== 'Published') return false;
    const roleMatch = a.targetRole === 'all' || a.targetRole === role;
    const priorityMatch = priorityFilter === 'All' || a.priority === priorityFilter;
    return roleMatch && priorityMatch;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-navy">Portal Announcements</h2>
          <p className="text-xs text-slate-500">
            Official training notices, schedule updates, and circulars.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {['All', 'Urgent', 'Important', 'Normal'].map((p) => (
            <button
              key={p}
              onClick={() => setPriorityFilter(p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                priorityFilter === p
                  ? 'bg-navy text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title="No Announcements Found"
          description="There are no published announcements matching your selected priority filter."
        />
      ) : (
        <div className="grid gap-4">
          {items.map((ann) => (
            <div
              key={ann.id}
              className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-beige/70 text-navy flex items-center justify-center shrink-0">
                    <Megaphone className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-navy">{ann.title}</h3>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-0.5">
                      <span className="inline-flex items-center gap-1">
                        <User className="w-3.5 h-3.5" />
                        {ann.authorName}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {ann.createdAt}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={ann.priority} />
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-beige-light text-navy capitalize">
                    {ann.targetRole === 'all' ? 'All Users' : `${ann.targetRole}s`}
                  </span>
                </div>
              </div>
              <p className="mt-3 text-sm text-slate-700 leading-relaxed">{ann.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
