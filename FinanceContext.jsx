import { createContext, useContext, useEffect, useState } from 'react';
import {
  getBudgetPerformance,
  getCategoryBreakdown,
  getInvestmentPerformance,
  getMonthlyExpenses,
  getMonthlyIncome,
  getNotifications,
  getPortfolioAllocation,
  getRecentTransactions,
  getSavingsProgress,
  getSpendingTrend,
  getTotalBalance,
  getTotalInvestmentReturns,
  getWalletActivity,
} from '../lib/finance';
import api from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const FinanceContext = createContext(null);

const emptyWorkspace = {
  accounts: [],
  transactions: [],
  expenses: [],
  budgets: [],
  goals: [],
  investments: [],
  investmentOptions: [],
  adminOverview: null,
  adminUsers: [],
  alert: null,
};

function normalizeRoleLabel(role) {
  return role === 'admin' ? 'Admin Portal' : 'Client Portal';
}

export function FinanceProvider({ children }) {
  const {
    changePassword: authChangePassword,
    forgotPassword,
    isAuthenticated,
    login: authLogin,
    logout: authLogout,
    refreshProfile,
    register: authRegister,
    updateProfile: authUpdateProfile,
    user: authUser,
  } = useAuth();
  const { notify } = useToast();
  const [workspace, setWorkspace] = useState(emptyWorkspace);
  const [loadingWorkspace, setLoadingWorkspace] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      loadWorkspace({ silent: true });
    } else {
      setWorkspace(emptyWorkspace);
    }
  }, [isAuthenticated, authUser?._id]);

  async function loadWorkspace({ silent = false } = {}) {
    if (!silent) {
      setLoadingWorkspace(true);
    }

    try {
      const { data } = await api.get('/dashboard/bootstrap');
      setWorkspace({
        accounts: data.wallets ?? [],
        transactions: data.transactions ?? [],
        expenses: data.expenses ?? [],
        budgets: data.budgets ?? [],
        goals: data.goals ?? [],
        investments: data.investments ?? [],
        investmentOptions: data.investmentOptions ?? [],
        adminOverview: data.adminOverview ?? null,
        adminUsers: data.adminUsers ?? [],
        alert: null,
      });
      return { ok: true, data };
    } catch (error) {
      notify({
        type: 'error',
        title: 'Workspace load failed',
        message: error.response?.data?.message || 'Unable to load your finance workspace.',
      });
      return { ok: false };
    } finally {
      if (!silent) {
        setLoadingWorkspace(false);
      }
    }
  }

  function showAlert(type, title, message) {
    setWorkspace((current) => ({
      ...current,
      alert: { type, title, message },
    }));
    notify({ type, title, message });
  }

  function dismissAlert() {
    setWorkspace((current) => ({ ...current, alert: null }));
  }

  async function login(payload) {
    const result = await authLogin({
      email: payload.email,
      password: payload.password,
      role: payload.role === 'Admin' ? 'admin' : 'user',
    });

    if (result.ok) {
      await loadWorkspace({ silent: true });
    }

    return result;
  }

  async function loginAsDemo(roleLabel = 'Client') {
    const credentials =
      roleLabel === 'Admin'
        ? { email: 'admin@smartbudgetsystem.com', password: 'Admin@123', role: 'admin' }
        : { email: 'user@smartbudgetsystem.com', password: 'User@123', role: 'user' };

    const result = await authLogin(credentials);
    if (result.ok) {
      await loadWorkspace({ silent: true });
    }
    return result;
  }

  async function register(payload) {
    const result = await authRegister({
      name: payload.name,
      email: payload.email,
      password: payload.password,
      role: payload.role === 'Admin' ? 'admin' : 'user',
      monthlyIncome: payload.monthlyIncome,
      accessCode: payload.accessCode,
      workspaceName: payload.workspaceName,
    });

    if (result.ok) {
      await loadWorkspace({ silent: true });
    }

    return result;
  }

  function logout() {
    setWorkspace(emptyWorkspace);
    authLogout();
  }

  async function requestPasswordReset(email) {
    return forgotPassword(email);
  }

  async function addFunds(payload) {
    try {
      await api.post('/wallets/funds', {
        walletId: payload.accountId,
        amount: Number(payload.amount),
        title: payload.title,
        category: payload.category,
        date: payload.date,
        note: payload.note,
      });
      await loadWorkspace({ silent: true });
      showAlert('success', 'Funds added', 'Wallet balance and transactions were refreshed.');
      return { ok: true };
    } catch (error) {
      showAlert(
        'error',
        'Unable to add funds',
        error.response?.data?.message || 'Please try again.',
      );
      return { ok: false };
    }
  }

  async function addExpense(payload) {
    try {
      await api.post('/expenses', {
        walletId: payload.accountId,
        title: payload.title,
        amount: Number(payload.amount),
        category: payload.category,
        date: payload.date,
        description: payload.note,
      });
      await loadWorkspace({ silent: true });
      showAlert('success', 'Expense saved', 'Wallet and expense analytics were updated.');
      return { ok: true };
    } catch (error) {
      showAlert(
        'error',
        'Expense not saved',
        error.response?.data?.message || 'Please try again.',
      );
      return { ok: false };
    }
  }

  async function updateExpense(id, payload) {
    try {
      await api.put(`/expenses/${id}`, {
        walletId: payload.accountId,
        title: payload.title,
        amount: Number(payload.amount),
        category: payload.category,
        date: payload.date,
        description: payload.note,
      });
      await loadWorkspace({ silent: true });
      showAlert('success', 'Expense updated', 'The expense entry was updated successfully.');
      return { ok: true };
    } catch (error) {
      showAlert(
        'error',
        'Update failed',
        error.response?.data?.message || 'Unable to update the expense.',
      );
      return { ok: false };
    }
  }

  async function deleteExpense(id) {
    try {
      await api.delete(`/expenses/${id}`);
      await loadWorkspace({ silent: true });
      showAlert('success', 'Expense deleted', 'The expense was removed and wallet funds were restored.');
      return { ok: true };
    } catch (error) {
      showAlert(
        'error',
        'Delete failed',
        error.response?.data?.message || 'Unable to delete the expense.',
      );
      return { ok: false };
    }
  }

  async function createBudget(payload) {
    try {
      if (payload.id) {
        await api.put(`/budgets/${payload.id}`, payload);
      } else {
        await api.post('/budgets', payload);
      }
      await loadWorkspace({ silent: true });
      showAlert('success', 'Budget saved', 'Your budget planner is up to date.');
      return { ok: true };
    } catch (error) {
      showAlert(
        'error',
        'Budget not saved',
        error.response?.data?.message || 'Unable to save this budget.',
      );
      return { ok: false };
    }
  }

  async function deleteBudget(id) {
    try {
      await api.delete(`/budgets/${id}`);
      await loadWorkspace({ silent: true });
      showAlert('success', 'Budget deleted', 'The selected budget was removed.');
      return { ok: true };
    } catch (error) {
      showAlert(
        'error',
        'Delete failed',
        error.response?.data?.message || 'Unable to delete the budget.',
      );
      return { ok: false };
    }
  }

  async function createGoal(payload) {
    try {
      if (payload.id) {
        await api.put(`/goals/${payload.id}`, payload);
      } else {
        await api.post('/goals', payload);
      }
      await loadWorkspace({ silent: true });
      showAlert('success', 'Goal saved', 'Savings goals were updated successfully.');
      return { ok: true };
    } catch (error) {
      showAlert(
        'error',
        'Goal not saved',
        error.response?.data?.message || 'Unable to save the goal.',
      );
      return { ok: false };
    }
  }

  async function deleteGoal(id) {
    try {
      await api.delete(`/goals/${id}`);
      await loadWorkspace({ silent: true });
      showAlert('success', 'Goal deleted', 'The selected goal was removed.');
      return { ok: true };
    } catch (error) {
      showAlert(
        'error',
        'Delete failed',
        error.response?.data?.message || 'Unable to delete the goal.',
      );
      return { ok: false };
    }
  }

  async function allocateToGoal(goalId, payload) {
    try {
      await api.post(`/goals/${goalId}/allocate`, {
        walletId: payload.walletId,
        amount: Number(payload.amount),
        date: payload.date,
        note: payload.note,
      });
      await loadWorkspace({ silent: true });
      showAlert('success', 'Funds allocated', 'Goal progress and wallet balance were updated.');
      return { ok: true };
    } catch (error) {
      showAlert(
        'error',
        'Allocation failed',
        error.response?.data?.message || 'Unable to allocate funds to this goal.',
      );
      return { ok: false };
    }
  }

  async function createInvestment(payload) {
    try {
      await api.post('/investments', {
        optionId: payload.optionId,
        walletId: payload.walletId,
        amountInvested: Number(payload.amountInvested),
        allocationHint: payload.allocationHint,
      });
      await loadWorkspace({ silent: true });
      showAlert('success', 'Investment created', 'The demo investment was added successfully.');
      return { ok: true };
    } catch (error) {
      showAlert(
        'error',
        'Investment failed',
        error.response?.data?.message || 'Unable to create the investment.',
      );
      return { ok: false };
    }
  }

  async function deleteInvestment(id) {
    try {
      await api.delete(`/investments/${id}`);
      await loadWorkspace({ silent: true });
      showAlert('success', 'Investment removed', 'The investment position was removed.');
      return { ok: true };
    } catch (error) {
      showAlert(
        'error',
        'Delete failed',
        error.response?.data?.message || 'Unable to remove the investment.',
      );
      return { ok: false };
    }
  }

  async function updateProfile(payload) {
    const result = await authUpdateProfile(payload);
    if (result.ok) {
      await refreshProfile();
      await loadWorkspace({ silent: true });
    }
    return result;
  }

  async function changePassword(payload) {
    return authChangePassword(payload);
  }

  async function loadAdminOverview() {
    const { data } = await api.get('/admin/overview');
    setWorkspace((current) => ({
      ...current,
      adminOverview: data,
    }));
    return data;
  }

  async function loadAdminUsers() {
    const { data } = await api.get('/admin/users');
    setWorkspace((current) => ({
      ...current,
      adminUsers: data.users ?? [],
      investmentOptions: data.investmentOptions ?? current.investmentOptions,
    }));
    return data;
  }

  async function createInvestmentOption(payload) {
    const { data } = await api.post('/admin/investment-options', payload);
    setWorkspace((current) => ({
      ...current,
      investmentOptions: [data.option, ...current.investmentOptions],
    }));
    notify({
      type: 'success',
      title: 'Option saved',
      message: 'Demo investment option created successfully.',
    });
    return data.option;
  }

  async function updateInvestmentOption(id, payload) {
    const { data } = await api.put(`/admin/investment-options/${id}`, payload);
    setWorkspace((current) => ({
      ...current,
      investmentOptions: current.investmentOptions.map((option) =>
        option._id === id ? data.option : option,
      ),
    }));
    notify({
      type: 'success',
      title: 'Option updated',
      message: 'Demo investment option updated successfully.',
    });
    return data.option;
  }

  async function deleteInvestmentOption(id) {
    await api.delete(`/admin/investment-options/${id}`);
    setWorkspace((current) => ({
      ...current,
      investmentOptions: current.investmentOptions.filter((option) => option._id !== id),
    }));
    notify({
      type: 'success',
      title: 'Option deleted',
      message: 'Demo investment option removed successfully.',
    });
  }

  const accounts = workspace.accounts;
  const transactions = workspace.transactions;
  const budgets = workspace.budgets;
  const goals = workspace.goals;
  const investments = workspace.investments;
  const user = {
    ...(authUser ?? {}),
    plan: normalizeRoleLabel(authUser?.role),
    notifications: authUser?.notifications ?? {
      budgetAlerts: true,
      savingsReminders: true,
      weeklyDigest: true,
    },
  };

  const value = {
    accounts,
    addExpense,
    addFunds,
    adminOverview: workspace.adminOverview,
    adminUsers: workspace.adminUsers,
    alert: workspace.alert,
    allocateToGoal,
    budgetPerformance: getBudgetPerformance(budgets, transactions),
    budgets,
    categoryBreakdown: getCategoryBreakdown(transactions),
    changePassword,
    createBudget,
    createGoal,
    createInvestment,
    createInvestmentOption,
    deleteBudget,
    deleteExpense,
    deleteGoal,
    deleteInvestment,
    deleteInvestmentOption,
    dismissAlert,
    expenses: workspace.expenses,
    investmentOptions: workspace.investmentOptions,
    investmentPerformance: getInvestmentPerformance(investments),
    investmentReturns: getTotalInvestmentReturns(investments),
    investments,
    isAuthenticated,
    loadingWorkspace,
    loadAdminOverview,
    loadAdminUsers,
    login,
    loginAsDemo,
    logout,
    monthlyExpenses: getMonthlyExpenses(transactions),
    monthlyIncome: getMonthlyIncome(transactions),
    notifications: getNotifications({ accounts, budgets, goals, transactions }),
    portfolioAllocation: getPortfolioAllocation(investments),
    recentTransactions: getRecentTransactions(transactions),
    refreshData: loadWorkspace,
    register,
    requestPasswordReset,
    savingsProgress: getSavingsProgress(goals),
    spendingTrend: getSpendingTrend(transactions),
    goals,
    totalBalance: getTotalBalance(accounts),
    transactions,
    updateExpense,
    updateInvestmentOption,
    updateProfile,
    user,
    walletActivity: getWalletActivity(accounts, transactions),
  };

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const context = useContext(FinanceContext);

  if (!context) {
    throw new Error('useFinance must be used within FinanceProvider');
  }

  return context;
}
