import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, CreditCard, ReceiptText, ShieldCheck, Users } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { formatCompactCurrency, formatCurrency, formatNumber } from '../../lib/utils';
import Card from '../../components/ui/Card';
import LoadingPanel from '../../components/ui/LoadingPanel';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';

const palette = ['#4d73ff', '#10b981', '#f59e0b', '#745cff'];

export default function AdminDashboardPage() {
  const { adminOverview, loadAdminOverview } = useFinance();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (adminOverview) return;

    setLoading(true);
    loadAdminOverview().finally(() => setLoading(false));
  }, [adminOverview]);

  const overview = adminOverview;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin control"
        title="Platform-wide finance intelligence"
        description="Monitor user adoption, wallet activity, transaction flow, and category trends from the administrative control center."
      />

      {loading && !overview ? (
        <Card className="p-6">
          <LoadingPanel lines={5} dark={false} />
        </Card>
      ) : null}

      {overview ? (
        <>
          <div className="grid gap-6 lg:grid-cols-4">
            <StatCard
              icon={Users}
              label="Registered users"
              value={formatNumber(overview.totals.totalUsers)}
              helper="Across client and admin roles"
              change={`${formatNumber(overview.totals.newUsersThisMonth)} new this month`}
            />
            <StatCard
              icon={CreditCard}
              label="Demo wallet value"
              value={formatCompactCurrency(overview.totals.totalWalletBalance)}
              helper="All wallet balances combined"
              change={`${formatCompactCurrency(overview.totals.totalTopUps)} top-ups`}
              accent="success"
            />
            <StatCard
              icon={ReceiptText}
              label="Tracked expenses"
              value={formatCompactCurrency(overview.totals.totalExpenses)}
              helper="Expense volume across users"
              change={`${formatNumber(overview.totals.totalTransactions)} transactions`}
              accent="warning"
            />
            <StatCard
              icon={ShieldCheck}
              label="Active investments"
              value={formatCompactCurrency(overview.totals.totalInvested)}
              helper="Demo money currently invested"
              change={`${formatCompactCurrency(overview.totals.totalReturns)} returns`}
              accent="violet"
            />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">
                    Platform trends
                  </p>
                  <h2 className="mt-2 text-2xl font-bold text-slate-950">Transaction activity</h2>
                </div>
                <BarChart3 className="h-5 w-5 text-brand-600" />
              </div>
              <div className="mt-6 h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={overview.transactionTrend}>
                    <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="month" stroke="#94a3b8" tickLine={false} axisLine={false} />
                    <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} />
                    <Tooltip />
                    <Bar dataKey="income" fill="#4d73ff" radius={[10, 10, 0, 0]} />
                    <Bar dataKey="expense" fill="#10b981" radius={[10, 10, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-6">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">
                User roles
              </p>
              <h2 className="mt-2 text-2xl font-bold text-slate-950">Role distribution</h2>
              <div className="mt-6 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={overview.roleDistribution} dataKey="value" nameKey="name" innerRadius={68} outerRadius={100}>
                      {overview.roleDistribution.map((item, index) => (
                        <Cell key={item.name} fill={palette[index % palette.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-3">
                {overview.roleDistribution.map((item, index) => (
                  <div key={item.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-3">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: palette[index % palette.length] }}
                      />
                      <span className="font-medium text-slate-700">{item.name}</span>
                    </div>
                    <span className="font-semibold text-slate-950">{formatNumber(item.value)}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
            <Card className="p-6">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">
                Spending mix
              </p>
              <h2 className="mt-2 text-2xl font-bold text-slate-950">Top categories</h2>
              <div className="mt-5 space-y-4">
                {overview.categorySpend.map((item, index) => (
                  <div key={item.category} className="rounded-3xl bg-slate-50 p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <p className="font-semibold text-slate-900">{item.category}</p>
                      <p className="text-sm font-semibold text-slate-500">
                        {formatCurrency(item.amount)}
                      </p>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${item.percentage}%`,
                          backgroundColor: palette[index % palette.length],
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">
                Latest users
              </p>
              <h2 className="mt-2 text-2xl font-bold text-slate-950">Recently joined accounts</h2>
              <div className="mt-5 space-y-4">
                {overview.recentUsers.map((item) => (
                  <div
                    key={item._id}
                    className="flex items-center justify-between rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4"
                  >
                    <div>
                      <p className="font-semibold text-slate-950">{item.name}</p>
                      <p className="mt-1 text-sm text-slate-500">{item.email}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-700">
                        {item.role}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {new Date(item.createdAt).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </>
      ) : null}
    </div>
  );
}
