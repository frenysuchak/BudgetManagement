import { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  PiggyBank,
  Plus,
  ReceiptText,
  Sparkles,
  Target,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { expenseCategories, reportHighlights } from '../../data/mockData';
import { formatCurrency, formatPercent } from '../../lib/utils';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import FormField from '../../components/ui/FormField';
import LoadingState from '../../components/ui/LoadingState';
import Modal from '../../components/ui/Modal';
import ProgressBar from '../../components/ui/ProgressBar';
import SectionHeading from '../../components/ui/SectionHeading';
import GoalCard from '../../components/data/GoalCard';
import InvestmentCard from '../../components/data/InvestmentCard';
import StatCard from '../../components/data/StatCard';
import TransactionTable from '../../components/data/TransactionTable';

const chartColors = ['#2563eb', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899'];

export default function DashboardPage() {
  const {
    accounts,
    addExpense,
    addFunds,
    budgetPerformance,
    categoryBreakdown,
    createBudget,
    createGoal,
    goals,
    investments,
    investmentReturns,
    monthlyExpenses,
    recentTransactions,
    savingsProgress,
    spendingTrend,
    totalBalance,
    user,
  } = useFinance();

  const [insightsLoading, setInsightsLoading] = useState(true);
  const [openModal, setOpenModal] = useState(null);
  const [fundsForm, setFundsForm] = useState({
    accountId: accounts[0]?.id ?? '',
    amount: '',
    title: 'Manual top-up',
    category: 'Transfer',
    date: new Date().toISOString().slice(0, 10),
    note: '',
  });
  const [expenseForm, setExpenseForm] = useState({
    accountId: accounts[0]?.id ?? '',
    title: '',
    category: expenseCategories[0],
    amount: '',
    date: new Date().toISOString().slice(0, 10),
    note: '',
  });
  const [budgetForm, setBudgetForm] = useState({
    category: expenseCategories[0],
    planned: '',
    alertThreshold: '85',
  });
  const [goalForm, setGoalForm] = useState({
    title: '',
    targetAmount: '',
    currentAmount: '',
    dueDate: '',
    monthlyContribution: '',
    strategy: '',
  });
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    const timer = window.setTimeout(() => setInsightsLoading(false), 850);
    return () => window.clearTimeout(timer);
  }, []);

  function closeModal() {
    setOpenModal(null);
    setFormErrors({});
  }

  function validateFundsForm() {
    const nextErrors = {};
    if (!fundsForm.accountId) nextErrors.accountId = 'Choose a wallet first.';
    if (!fundsForm.amount || Number(fundsForm.amount) <= 0) nextErrors.amount = 'Enter a valid amount.';
    setFormErrors(nextErrors);
    return !Object.keys(nextErrors).length;
  }

  function validateExpenseForm() {
    const nextErrors = {};
    if (!expenseForm.title.trim()) nextErrors.title = 'Expense title is required.';
    if (!expenseForm.amount || Number(expenseForm.amount) <= 0) nextErrors.amount = 'Enter a valid amount.';
    setFormErrors(nextErrors);
    return !Object.keys(nextErrors).length;
  }

  function validateBudgetForm() {
    const nextErrors = {};
    if (!budgetForm.category) nextErrors.category = 'Choose a category.';
    if (!budgetForm.planned || Number(budgetForm.planned) <= 0) nextErrors.planned = 'Enter a valid budget amount.';
    setFormErrors(nextErrors);
    return !Object.keys(nextErrors).length;
  }

  function validateGoalForm() {
    const nextErrors = {};
    if (!goalForm.title.trim()) nextErrors.title = 'Goal title is required.';
    if (!goalForm.targetAmount || Number(goalForm.targetAmount) <= 0) nextErrors.targetAmount = 'Enter a valid target amount.';
    if (goalForm.currentAmount === '' || Number(goalForm.currentAmount) < 0) nextErrors.currentAmount = 'Current amount cannot be negative.';
    if (!goalForm.dueDate) nextErrors.dueDate = 'Select a due date.';
    setFormErrors(nextErrors);
    return !Object.keys(nextErrors).length;
  }

  function handleFundsSubmit(event) {
    event.preventDefault();
    if (!validateFundsForm()) return;
    const result = addFunds(fundsForm);
    if (result.ok) {
      closeModal();
      setFundsForm((current) => ({ ...current, amount: '', note: '' }));
    }
  }

  function handleExpenseSubmit(event) {
    event.preventDefault();
    if (!validateExpenseForm()) return;
    const result = addExpense(expenseForm);
    if (result.ok) {
      closeModal();
      setExpenseForm((current) => ({ ...current, title: '', amount: '', note: '' }));
    }
  }

  function handleBudgetSubmit(event) {
    event.preventDefault();
    if (!validateBudgetForm()) return;
    const result = createBudget(budgetForm);
    if (result.ok) {
      closeModal();
      setBudgetForm((current) => ({ ...current, planned: '' }));
    }
  }

  function handleGoalSubmit(event) {
    event.preventDefault();
    if (!validateGoalForm()) return;
    const result = createGoal(goalForm);
    if (result.ok) {
      closeModal();
      setGoalForm({
        title: '',
        targetAmount: '',
        currentAmount: '',
        dueDate: '',
        monthlyContribution: '',
        strategy: '',
      });
    }
  }

  const averageBudgetUsage = budgetPerformance.reduce((sum, item) => sum + item.usage, 0) / (budgetPerformance.length || 1);
  const topCategories = categoryBreakdown.slice(0, 5);

  return (
    <div className="space-y-6">
      <Card tone="dark" className="dashboard-gradient p-6 text-white sm:p-8">
        <div className="grid gap-8 xl:grid-cols-[1.12fr_0.88fr]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold text-slate-100">
              <Sparkles className="h-4 w-4 text-emerald-300" />
              {user.plan} for SmartBudgetSystem
            </div>
            <h2 className="mt-5 max-w-3xl text-4xl font-bold leading-tight">
              A polished budget command center with wallet, planning, savings, and investment insights.
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-8 text-slate-300">
              Track total balance, monthly spending, savings momentum, and portfolio growth through a refined dashboard designed to feel like a modern fintech product.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button variant="subtle" onClick={() => setOpenModal('funds')}><Plus className="h-4 w-4" />Add funds</Button>
              <Button variant="subtle" onClick={() => setOpenModal('expense')}><ReceiptText className="h-4 w-4" />Log expense</Button>
              <Button variant="subtle" onClick={() => setOpenModal('budget')}><PiggyBank className="h-4 w-4" />Create budget</Button>
              <Button variant="subtle" onClick={() => setOpenModal('goal')}><Target className="h-4 w-4" />Set goal</Button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { label: 'Net wallet balance', value: totalBalance, helper: 'Across 3 tracked wallets' },
              { label: 'Monthly spending', value: monthlyExpenses, helper: 'Latest billing cycle' },
              { label: 'Portfolio gains', value: investmentReturns, helper: 'Current unrealized return' },
              { label: 'Savings completion', value: `${formatPercent(savingsProgress)}`, helper: 'Combined goal progress' },
            ].map((item) => (
              <div key={item.label} className="rounded-[28px] border border-white/10 bg-white/[0.08] p-5">
                <p className="text-sm text-slate-300">{item.label}</p>
                <p className="mt-3 text-3xl font-bold text-white">{typeof item.value === 'string' ? item.value : formatCurrency(item.value)}</p>
                <p className="mt-2 text-sm text-slate-400">{item.helper}</p>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-4">
        <StatCard label="Wallet balance" value={totalBalance} change={7.4} helper="vs last month" icon={Wallet} />
        <StatCard label="Monthly spending" value={monthlyExpenses} change={-3.2} helper="cost discipline" icon={ReceiptText} accent="warning" />
        <StatCard label="Savings progress" value={Math.round((savingsProgress / 100) * totalBalance)} change={5.8} helper={`${formatPercent(savingsProgress)} complete`} icon={PiggyBank} accent="success" />
        <StatCard label="Investment returns" value={investmentReturns} change={9.1} helper="portfolio growth" icon={TrendingUp} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <Card className="p-6">
          <SectionHeading eyebrow="Performance" title="Spending and savings trend" description="Compare how cash outflow and monthly savings have evolved over the recent cycle." />
          <div className="mt-6 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={spendingTrend}>
                <defs>
                  <linearGradient id="expensesGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="savingsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#94a3b8" tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ borderRadius: '18px', border: '1px solid #e2e8f0', backgroundColor: '#ffffff' }} />
                <Area type="monotone" dataKey="expenses" stroke="#2563eb" fill="url(#expensesGradient)" strokeWidth={3} />
                <Area type="monotone" dataKey="savings" stroke="#10b981" fill="url(#savingsGradient)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="p-6">
            <SectionHeading eyebrow="Breakdown" title="Spend by category" description="This month's strongest cost centers." />
            <div className="mt-6 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={topCategories} dataKey="value" nameKey="category" innerRadius={58} outerRadius={88} paddingAngle={3}>
                    {topCategories.map((item, index) => <Cell key={item.category} fill={chartColors[index % chartColors.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 space-y-3">
              {topCategories.map((item, index) => (
                <div key={item.category} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-3">
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: chartColors[index % chartColors.length] }} />
                    <span className="font-medium text-slate-700">{item.category}</span>
                  </div>
                  <span className="font-semibold text-slate-950">{formatCurrency(item.value)}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <SectionHeading eyebrow="Insights" title="AI-style summary" description="Presentation-friendly highlights generated from sample data." />
            <div className="mt-5">
              {insightsLoading ? (
                <LoadingState lines={4} />
              ) : (
                <div className="space-y-3">
                  {reportHighlights.map((highlight) => (
                    <div key={highlight} className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">{highlight}</div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <Card className="p-6">
          <SectionHeading eyebrow="Budgets" title="Budget health" description="Track which categories are under control and where attention is needed." />
          <div className="mt-6 space-y-5">
            {budgetPerformance.map((budget) => (
              <div key={budget.id}>
                <div className="mb-2 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-slate-950">{budget.category}</p>
                    <p className="text-sm text-slate-500">{formatCurrency(budget.spent)} spent of {formatCurrency(budget.planned)}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${budget.status === 'overspent' ? 'bg-rose-50 text-rose-700' : budget.status === 'warning' ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}>
                    {budget.status === 'overspent' ? 'Overspent' : budget.status === 'warning' ? 'Near limit' : 'Healthy'}
                  </span>
                </div>
                <ProgressBar value={budget.usage} tone={budget.status === 'overspent' ? 'danger' : budget.status === 'warning' ? 'warning' : 'success'} />
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-3xl bg-slate-950 px-5 py-4 text-white">
            <p className="text-sm text-white/70">Average budget usage</p>
            <p className="mt-2 text-2xl font-bold">{formatPercent(averageBudgetUsage)}</p>
          </div>
        </Card>

        <TransactionTable title="Recent transactions" description="A clean ledger preview with status, notes, and category labels." transactions={recentTransactions} maxRows={6} showControls={false} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="space-y-6">
          <SectionHeading eyebrow="Goals" title="Savings milestones" description="Every goal card shows progress percentage, contribution pace, and due-date context." />
          <div className="grid gap-6">{goals.map((goal) => <GoalCard key={goal.id} goal={goal} />)}</div>
        </div>

        <div className="space-y-6">
          <SectionHeading eyebrow="Investments" title="Portfolio positions" description="Core investment cards highlight value, unrealized gains, risk level, and return profile." />
          <div className="grid gap-6">{investments.map((investment) => <InvestmentCard key={investment.id} investment={investment} />)}</div>
        </div>
      </div>

      <Modal open={openModal === 'funds'} onClose={closeModal} title="Add funds to wallet" description="Log a top-up so balances and transaction history refresh instantly.">
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleFundsSubmit}>
          <FormField as="select" label="Wallet" value={fundsForm.accountId} onChange={(event) => setFundsForm((current) => ({ ...current, accountId: event.target.value }))} error={formErrors.accountId} options={accounts.map((account) => ({ value: account.id, label: account.name }))} />
          <FormField label="Amount" type="number" value={fundsForm.amount} onChange={(event) => setFundsForm((current) => ({ ...current, amount: event.target.value }))} error={formErrors.amount} placeholder="Enter amount" />
          <FormField label="Title" value={fundsForm.title} onChange={(event) => setFundsForm((current) => ({ ...current, title: event.target.value }))} placeholder="Top-up title" />
          <FormField label="Date" type="date" value={fundsForm.date} onChange={(event) => setFundsForm((current) => ({ ...current, date: event.target.value }))} />
          <div className="sm:col-span-2"><FormField as="textarea" label="Note" value={fundsForm.note} onChange={(event) => setFundsForm((current) => ({ ...current, note: event.target.value }))} placeholder="Optional context for the top-up" /></div>
          <div className="sm:col-span-2 flex justify-end gap-3">
            <Button variant="outline" onClick={closeModal}>Cancel</Button>
            <Button type="submit" variant="gradient">Save funds</Button>
          </div>
        </form>
      </Modal>

      <Modal open={openModal === 'expense'} onClose={closeModal} title="Log new expense" description="Add spending activity and let the dashboard recalculate budgets and trends.">
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleExpenseSubmit}>
          <FormField label="Expense title" value={expenseForm.title} onChange={(event) => setExpenseForm((current) => ({ ...current, title: event.target.value }))} error={formErrors.title} placeholder="Groceries, course fee, taxi" />
          <FormField label="Amount" type="number" value={expenseForm.amount} onChange={(event) => setExpenseForm((current) => ({ ...current, amount: event.target.value }))} error={formErrors.amount} placeholder="Enter amount" />
          <FormField as="select" label="Category" value={expenseForm.category} onChange={(event) => setExpenseForm((current) => ({ ...current, category: event.target.value }))} options={expenseCategories.map((category) => ({ value: category, label: category }))} />
          <FormField as="select" label="Wallet" value={expenseForm.accountId} onChange={(event) => setExpenseForm((current) => ({ ...current, accountId: event.target.value }))} options={accounts.map((account) => ({ value: account.id, label: account.name }))} />
          <FormField label="Date" type="date" value={expenseForm.date} onChange={(event) => setExpenseForm((current) => ({ ...current, date: event.target.value }))} />
          <div className="sm:col-span-2"><FormField as="textarea" label="Note" value={expenseForm.note} onChange={(event) => setExpenseForm((current) => ({ ...current, note: event.target.value }))} placeholder="Optional note" /></div>
          <div className="sm:col-span-2 flex justify-end gap-3">
            <Button variant="outline" onClick={closeModal}>Cancel</Button>
            <Button type="submit" variant="gradient">Add expense</Button>
          </div>
        </form>
      </Modal>

      <Modal open={openModal === 'budget'} onClose={closeModal} title="Create budget plan" description="Define a monthly spending cap and alert threshold for a category.">
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleBudgetSubmit}>
          <FormField as="select" label="Category" value={budgetForm.category} onChange={(event) => setBudgetForm((current) => ({ ...current, category: event.target.value }))} error={formErrors.category} options={expenseCategories.map((category) => ({ value: category, label: category }))} />
          <FormField label="Planned budget" type="number" value={budgetForm.planned} onChange={(event) => setBudgetForm((current) => ({ ...current, planned: event.target.value }))} error={formErrors.planned} placeholder="Enter monthly target" />
          <FormField label="Alert threshold (%)" type="number" value={budgetForm.alertThreshold} onChange={(event) => setBudgetForm((current) => ({ ...current, alertThreshold: event.target.value }))} helperText="Receive a warning before the category hits the limit." />
          <div className="sm:col-span-2 flex justify-end gap-3">
            <Button variant="outline" onClick={closeModal}>Cancel</Button>
            <Button type="submit" variant="gradient">Save budget</Button>
          </div>
        </form>
      </Modal>

      <Modal open={openModal === 'goal'} onClose={closeModal} title="Add savings goal" description="Set a new milestone with timeline and monthly contribution guidance.">
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleGoalSubmit}>
          <div className="sm:col-span-2"><FormField label="Goal title" value={goalForm.title} onChange={(event) => setGoalForm((current) => ({ ...current, title: event.target.value }))} error={formErrors.title} placeholder="Emergency fund, new device, travel" /></div>
          <FormField label="Target amount" type="number" value={goalForm.targetAmount} onChange={(event) => setGoalForm((current) => ({ ...current, targetAmount: event.target.value }))} error={formErrors.targetAmount} />
          <FormField label="Current amount" type="number" value={goalForm.currentAmount} onChange={(event) => setGoalForm((current) => ({ ...current, currentAmount: event.target.value }))} error={formErrors.currentAmount} />
          <FormField label="Due date" type="date" value={goalForm.dueDate} onChange={(event) => setGoalForm((current) => ({ ...current, dueDate: event.target.value }))} error={formErrors.dueDate} />
          <FormField label="Monthly contribution" type="number" value={goalForm.monthlyContribution} onChange={(event) => setGoalForm((current) => ({ ...current, monthlyContribution: event.target.value }))} />
          <div className="sm:col-span-2"><FormField as="textarea" label="Strategy" value={goalForm.strategy} onChange={(event) => setGoalForm((current) => ({ ...current, strategy: event.target.value }))} placeholder="Describe how this goal will be funded" /></div>
          <div className="sm:col-span-2 flex justify-end gap-3">
            <Button variant="outline" onClick={closeModal}>Cancel</Button>
            <Button type="submit" variant="gradient">Add goal</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
