import { Bell, ChevronDown, LogOut, Menu, Search, Settings } from 'lucide-react';
import { useState } from 'react';
import { getInitials } from '../../lib/utils';
import Button from '../ui/Button';

export default function Topbar({
  currentPage,
  user,
  globalSearch,
  setGlobalSearch,
  onOpenSidebar,
  onLogout,
}) {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifications = [
    {
      title: 'Budget insights refreshed',
      text: 'Your latest spending trends and category alerts are ready to review.',
    },
    {
      title: 'Portfolio snapshot updated',
      text: 'Investment returns and allocation charts have been recalculated.',
    },
    {
      title: 'Role-based access active',
      text: 'Admin and client tools are available based on your account permissions.',
    },
  ];

  return (
    <header className="glass-panel sticky top-4 z-40 mb-6 px-4 py-4 sm:px-5">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenSidebar}
            className="rounded-2xl border border-white/10 bg-white/10 p-3 text-slate-200 transition hover:bg-white/[0.14] lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <p className="text-sm text-slate-400">{currentPage?.description}</p>
            <h2 className="text-2xl font-bold text-white">{currentPage?.label}</h2>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative min-w-[260px] flex-1 sm:flex-none">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={globalSearch}
              onChange={(event) => setGlobalSearch(event.target.value)}
              placeholder="Search the current module"
              className="field-shell-dark pl-11"
            />
          </label>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotificationsOpen((current) => !current);
                setProfileOpen(false);
              }}
              className="relative rounded-2xl border border-white/10 bg-white/10 p-3 text-slate-200 transition hover:bg-white/15"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </button>
            {notificationsOpen ? (
              <div className="absolute right-0 top-15 z-20 w-[320px] rounded-[28px] border border-white/10 bg-slate-950/95 p-4 shadow-[0_24px_80px_rgba(2,6,23,0.55)] backdrop-blur-xl">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Notifications
                </p>
                <div className="mt-4 space-y-3">
                  {notifications.map((notification) => (
                    <div
                      key={notification.title}
                      className="rounded-3xl border border-white/[0.08] bg-white/[0.06] p-4"
                    >
                      <p className="font-semibold text-white">{notification.title}</p>
                      <p className="mt-2 text-sm leading-6 text-slate-300">{notification.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen((current) => !current);
                setNotificationsOpen(false);
              }}
              className="flex items-center gap-3 rounded-[24px] border border-white/10 bg-white/10 px-3 py-2 text-left text-white transition hover:bg-white/15"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#4d73ff,#745cff)] text-sm font-bold shadow-[0_15px_35px_rgba(77,115,255,0.35)]">
                {getInitials(user?.name)}
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-semibold">{user?.name}</p>
                <p className="text-xs uppercase tracking-[0.18em] text-slate-400">{user?.role}</p>
              </div>
              <ChevronDown className="h-4 w-4 text-slate-400" />
            </button>
            {profileOpen ? (
              <div className="absolute right-0 top-16 z-20 w-64 rounded-[28px] border border-white/10 bg-slate-950/95 p-4 shadow-[0_24px_80px_rgba(2,6,23,0.55)] backdrop-blur-xl">
                  <div className="rounded-3xl border border-white/[0.08] bg-white/[0.06] p-4">
                  <p className="font-semibold text-white">{user?.name}</p>
                  <p className="mt-1 text-sm text-slate-400">{user?.email}</p>
                </div>
                <div className="mt-4 space-y-2">
                  <Button
                    variant="subtle"
                    className="w-full justify-start"
                    onClick={() => (window.location.href = '/app/profile')}
                  >
                    <Settings className="h-4 w-4" />
                    Open settings
                  </Button>
                  <Button variant="subtle" className="w-full justify-start" onClick={onLogout}>
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}
