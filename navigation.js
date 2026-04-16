import {
  BarChart3,
  CreditCard,
  Landmark,
  LayoutDashboard,
  PiggyBank,
  ReceiptText,
  Settings,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react';

const userItems = [
  {
    label: 'Dashboard',
    description: 'Portfolio and budget overview',
    path: '/app/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'Wallet',
    description: 'Balances and transactions',
    path: '/app/wallet',
    icon: CreditCard,
  },
  {
    label: 'Expenses',
    description: 'Spending ledger and filters',
    path: '/app/expenses',
    icon: ReceiptText,
  },
  {
    label: 'Budgets',
    description: 'Monthly category planning',
    path: '/app/budgets',
    icon: PiggyBank,
  },
  {
    label: 'Goals',
    description: 'Savings milestones',
    path: '/app/goals',
    icon: Landmark,
  },
  {
    label: 'Investments',
    description: 'Simulation and portfolio',
    path: '/app/investments',
    icon: TrendingUp,
  },
  {
    label: 'Reports',
    description: 'Analytics and trends',
    path: '/app/reports',
    icon: BarChart3,
  },
  {
    label: 'Profile',
    description: 'Settings and preferences',
    path: '/app/profile',
    icon: Settings,
  },
];

const adminItems = [
  {
    label: 'Admin Dashboard',
    description: 'Platform-wide control center',
    path: '/app/admin/dashboard',
    icon: ShieldCheck,
  },
  {
    label: 'Admin Users',
    description: 'Users and investment options',
    path: '/app/admin/users',
    icon: Users,
  },
  ...userItems,
];

export function getNavigationForRole(role) {
  return role === 'admin' ? adminItems : userItems;
}

export function getCurrentPage(navigation, pathname) {
  return navigation.find((item) => pathname.startsWith(item.path)) ?? navigation[0];
}

export const roleLabels = {
  admin: 'Admin Control',
  user: 'Client Portal',
};
