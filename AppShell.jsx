import { motion } from 'framer-motion';
import { Outlet, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { getCurrentPage, getNavigationForRole } from '../../data/navigation';
import { useAuth } from '../../context/AuthContext';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function AppShell() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const location = useLocation();
  const navigation = getNavigationForRole(user?.role);
  const currentPage = getCurrentPage(navigation, location.pathname);

  return (
    <div className="app-shell-bg min-h-screen">
      <div className="mx-auto flex max-w-[1600px] gap-4 px-4 py-4 lg:px-6">
        <Sidebar
          navigation={navigation}
          user={user}
          mobileOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
        />
        <div className="min-w-0 flex-1">
          <Topbar
            currentPage={currentPage}
            user={user}
            globalSearch={globalSearch}
            setGlobalSearch={setGlobalSearch}
            onOpenSidebar={() => setMobileOpen(true)}
            onLogout={logout}
          />
          <motion.main
            key={location.pathname}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
          >
            <Outlet context={{ globalSearch, setGlobalSearch }} />
          </motion.main>
        </div>
      </div>
    </div>
  );
}
