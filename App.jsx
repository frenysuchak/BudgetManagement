import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AppShell from './components/layout/AppShell';
import { useAuth } from './context/AuthContext';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage'));
const DashboardPage = lazy(() => import('./pages/dashboard/DashboardPage'));
const WalletPage = lazy(() => import('./pages/dashboard/WalletPage'));
const ExpenseTrackerPage = lazy(() => import('./pages/dashboard/ExpenseTrackerPage'));
const BudgetPlannerPage = lazy(() => import('./pages/dashboard/BudgetPlannerPage'));
const SavingsGoalsPage = lazy(() => import('./pages/dashboard/SavingsGoalsPage'));
const InvestmentPlannerPage = lazy(() => import('./pages/dashboard/InvestmentPlannerPage'));
const ReportsPage = lazy(() => import('./pages/dashboard/ReportsPage'));
const ProfileSettingsPage = lazy(() => import('./pages/dashboard/ProfileSettingsPage'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage'));

function ScreenLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6 text-center text-white">
      <div className="glass-panel max-w-lg p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-200/80">
          SmartBudgetSystem
        </p>
        <h2 className="mt-3 text-3xl font-bold text-white">Preparing your workspace</h2>
        <p className="mt-3 text-sm leading-7 text-slate-300">
          Wallets, budgets, savings goals, and investment analytics are loading.
        </p>
      </div>
    </div>
  );
}

function ProtectedLayout() {
  const { authReady, isAuthenticated } = useAuth();

  if (!authReady) return <ScreenLoader />;

  return isAuthenticated ? <AppShell /> : <Navigate to="/login" replace />;
}

function PublicOnly({ children }) {
  const { authReady, isAuthenticated } = useAuth();

  if (!authReady) return <ScreenLoader />;

  return isAuthenticated ? <Navigate to="/app/dashboard" replace /> : children;
}

function RoleGate({ allowedRoles, children }) {
  const { user } = useAuth();

  return allowedRoles.includes(user?.role) ? children : <Navigate to="/app/dashboard" replace />;
}

export default function App() {
  const { isAuthenticated } = useAuth();

  return (
    <Suspense fallback={<ScreenLoader />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/login"
          element={
            <PublicOnly>
              <LoginPage />
            </PublicOnly>
          }
        />
        <Route
          path="/register"
          element={
            <PublicOnly>
              <RegisterPage />
            </PublicOnly>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <PublicOnly>
              <ForgotPasswordPage />
            </PublicOnly>
          }
        />
        <Route path="/app" element={<ProtectedLayout />}>
          <Route index element={<Navigate to="/app/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="wallet" element={<WalletPage />} />
          <Route path="expenses" element={<ExpenseTrackerPage />} />
          <Route path="budgets" element={<BudgetPlannerPage />} />
          <Route path="goals" element={<SavingsGoalsPage />} />
          <Route path="investments" element={<InvestmentPlannerPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="profile" element={<ProfileSettingsPage />} />
          <Route
            path="admin/dashboard"
            element={
              <RoleGate allowedRoles={['admin']}>
                <AdminDashboardPage />
              </RoleGate>
            }
          />
          <Route
            path="admin/users"
            element={
              <RoleGate allowedRoles={['admin']}>
                <AdminUsersPage />
              </RoleGate>
            }
          />
        </Route>
        <Route
          path="*"
          element={<Navigate to={isAuthenticated ? '/app/dashboard' : '/'} replace />}
        />
      </Routes>
    </Suspense>
  );
}
