import { AnimatePresence, motion } from 'framer-motion';
import { NavLink } from 'react-router-dom';
import { BookOpenCheck, X } from 'lucide-react';
import { classNames } from '../../lib/utils';

function SidebarContent({ navigation, user, onClose }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-[linear-gradient(135deg,#4d73ff,#745cff)] p-3 text-white shadow-[0_16px_40px_rgba(77,115,255,0.35)]">
            <BookOpenCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-bold text-white">SmartBudgetSystem</p>
            <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
              Digital Wallet Suite
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full border border-white/10 p-2 text-slate-400 transition hover:bg-white/10 lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="px-5 py-5">
        <div className="rounded-[28px] border border-white/[0.08] bg-white/[0.06] p-4">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Signed in as</p>
          <p className="mt-2 text-lg font-semibold text-white">{user?.name}</p>
          <p className="mt-1 text-sm text-slate-400">{user?.role?.toUpperCase()}</p>
        </div>
      </div>

      <nav className="flex-1 space-y-2 px-4 pb-6">
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) =>
                classNames(
                  'group flex items-center gap-3 rounded-[24px] px-4 py-3 text-sm transition',
                  isActive
                    ? 'bg-white text-slate-950 shadow-[0_16px_40px_rgba(255,255,255,0.08)]'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white',
                )
              }
            >
              <div className="rounded-2xl bg-slate-950/10 p-2 transition group-hover:bg-white/15">
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <p className="font-semibold">{item.label}</p>
                <p className="text-xs text-current/60">{item.description}</p>
              </div>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}

export default function Sidebar({ navigation, user, mobileOpen, onClose }) {
  return (
    <>
      <aside className="hidden w-[300px] shrink-0 lg:block">
        <div className="glass-panel sticky top-4 h-[calc(100vh-2rem)] overflow-hidden">
          <SidebarContent navigation={navigation} user={user} onClose={onClose} />
        </div>
      </aside>
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            className="fixed inset-0 z-[90] bg-slate-950/55 backdrop-blur-sm lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          >
            <motion.aside
              initial={{ x: -24, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -24, opacity: 0 }}
              className="h-full w-[88vw] max-w-[320px] p-4"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="glass-panel h-full overflow-hidden">
                <SidebarContent navigation={navigation} user={user} onClose={onClose} />
              </div>
            </motion.aside>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
