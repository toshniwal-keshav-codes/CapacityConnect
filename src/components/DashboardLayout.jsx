import React, { useState } from 'react';
import { Menu, X, Bell, LogOut, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import BrandLogo from './BrandLogo';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';

export default function DashboardLayout({
  navItems,
  activeTab,
  onTabChange,
  roleLabel,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const { currentUser, logout, db } = useData();
  const toast = useToast();
  const navigate = useNavigate();

  const visibleAnnouncements = db.announcements
    .filter(
      (a) =>
        a.status === 'Published' &&
        (a.targetRole === 'all' || a.targetRole === currentUser?.role)
    )
    .slice(0, 4);

  const activeNav = navItems.find((item) => item.id === activeTab) || navItems[0];

  const handleLogout = () => {
    logout();
    toast.info('Logged out successfully.');
    navigate('/login');
  };

  const initials = (currentUser?.name || 'U')
    .split(' ')
    .filter((p) => !p.endsWith('.'))
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-navy text-white">
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
        <BrandLogo dark />
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-5 py-3 bg-navy-dark/50 border-b border-white/10 flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-golden">
          {roleLabel} Portal
        </span>
        <span className="text-[11px] text-beige/80 font-mono">
          {currentUser?.employeeId || 'EMP'}
        </span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.id === activeTab;
          return (
            <button
              key={item.id}
              onClick={() => {
                onTabChange(item.id);
                setMobileOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-burnt text-white shadow-sm'
                  : 'text-slate-200 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3 truncate">
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-golden/90'}`} />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge > 0 && (
                <span
                  className={`px-2 py-0.5 text-[11px] font-bold rounded-full ${
                    isActive ? 'bg-white text-burnt' : 'bg-crimson text-white'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-beige hover:bg-crimson hover:text-white transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 fixed inset-y-0 left-0 z-30 shadow-lg">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden bg-navy/60 backdrop-blur-[1px]"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="w-64 max-w-[82vw] h-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content Wrapper */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="sticky top-0 z-20 bg-white border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-navy hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <span>{roleLabel}</span>
                <ChevronRight className="w-3 h-3" />
                <span className="text-burnt font-medium truncate">{activeNav?.label}</span>
              </div>
              <h1 className="text-base sm:text-lg font-bold text-navy truncate">
                {activeNav?.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Notifications Bell */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen((p) => !p)}
                className="relative p-2 rounded-xl text-slate-600 hover:text-navy hover:bg-beige-light/60 transition-colors"
                aria-label="Announcements"
              >
                <Bell className="w-5 h-5" />
                {visibleAnnouncements.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-crimson" />
                )}
              </button>

              {notifOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setNotifOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200 z-40 overflow-hidden">
                    <div className="px-4 py-3 bg-navy text-white flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider">
                        Recent Announcements
                      </span>
                      <span className="text-[11px] text-golden">
                        {visibleAnnouncements.length} Active
                      </span>
                    </div>
                    <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                      {visibleAnnouncements.length === 0 ? (
                        <p className="p-4 text-xs text-slate-500 text-center">
                          No announcements at the moment.
                        </p>
                      ) : (
                        visibleAnnouncements.map((ann) => (
                          <div key={ann.id} className="p-3.5 hover:bg-slate-50">
                            <p className="text-xs font-bold text-navy line-clamp-1">
                              {ann.title}
                            </p>
                            <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                              {ann.message}
                            </p>
                            <p className="text-[10px] text-slate-400 mt-1.5">
                              {ann.createdAt} • {ann.authorName}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* User Badge */}
            <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
              <div className="w-9 h-9 rounded-full bg-navy text-golden font-bold text-xs flex items-center justify-center shrink-0">
                {initials}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-navy leading-tight">
                  {currentUser?.name}
                </p>
                <p className="text-[11px] text-slate-500 leading-tight">
                  {currentUser?.department}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
