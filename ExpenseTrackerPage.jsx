import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { FileText, Plus, ReceiptText, TrendingDown, Wallet } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { expenseCategories } from '../../data/mockData';
import { formatCurrency, formatNumber } from '../../lib/utils';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import FormField from '../../components/ui/FormField';
import Modal from '../../components/ui/Modal';
import SectionHeading from '../../components/ui/SectionHeading';
import TransactionTable from '../../components/data/TransactionTable';

export default function ExpenseTrackerPage() {
  const { accounts, addExpense, categoryBreakdown, monthlyExpenses, transactions } = useFinance();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [type, setType] = useState('expense');
  const [openModal, setOpenModal] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    accountId: accounts[0]?.id ?? '',
    title: '',
    category: expenseCategories[0],
    amount: '',
    date: new Date().toISOString().slice(0, 10),
    note: '',
  });

  const expenseOnly = transactions.filter((transaction) => transaction.type === 'expense');
  const averageExpense = expenseOnly.length ? monthlyExpenses / expenseOnly.length : 0;
  const highestExpense = expenseOnly.reduce(
    (largest, transaction) => (transaction.amount > largest.amount ? transaction : largest),
    expenseOnly[0] ?? { amount: 0, title: 'No expense yet' },
  );

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};

    if (!form.title.trim()) {
      nextErrors.title = 'Expense title is required.';
    }

    if (!form.amount || Number(form.amount) <= 0) {
      nextErrors.amount = 'Enter a valid amount.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      return;
    }

    const result = addExpense(form);
    if (result.ok) {
      setOpenModal(false);
      setErrors({});
      setForm((current) => ({
        ...current,
        title: '',
        amount: '',
        note: '',
      }));
    }
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Expense tracker"
        title="Monitor spending with clean filters and category insights"
        description="Log new expenses, search the ledger, and understand where monthly cash is going."
        action={
          <Button variant="gradient" onClick={() => setOpenModal(true)}>
            <Plus className="h-4 w-4" />
            Add expense
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">Monthly expenses</p>
              <p className="mt-3 text-3xl font-bold text-slate-950">{formatCurrency(monthlyExpenses)}</p>
            </div>
            <div className="rounded-2xl bg-rose-50 p-3 text-rose-600">
              <TrendingDown className="h-5 w-5" />
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">Average expense ticket</p>
              <p className="mt-3 text-3xl font-bold text-slate-950">{formatCurrency(averageExpense)}</p>
            </div>
            <div className="rounded-2xl bg-brand-50 p-3 text-brand-600">
              <Wallet className="h-5 w-5" />
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">Largest logged expense</p>
              <p className="mt-3 text-2xl font-bold text-slate-950">{highestExpense.title}</p>
              <p className="mt-2 text-sm text-slate-500">{formatCurrency(highestExpense.amount)}</p>
            </div>
            <div className="rounded-2xl bg-amber-50 p-3 text-amber-600">
              <ReceiptText className="h-5 w-5" />
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.18fr_0.82fr]">
        <TransactionTable
          title="Expense ledger"
          description="Use search, category, and type filters to surface the transactions you want to present."
          transactions={transactions}
          searchValue={search}
          onSearchChange={setSearch}
          categoryValue={category}
          onCategoryChange={setCategory}
          typeValue={type}
          onTypeChange={setType}
        />

        <Card className="p-6">
          <SectionHeading
            eyebrow="Category view"
            title="Spending by category"
            description="Sample data updates automatically when new expenses are added."
          />
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryBreakdown}>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="category" stroke="#94a3b8" tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#2563eb" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 rounded-3xl bg-slate-50 p-4 text-sm text-slate-600">
            Active categories this month: <span className="font-semibold text-slate-950">{formatNumber(categoryBreakdown.length)}</span>
          </div>
        </Card>
      </div>

      <EmptyState
        icon={FileText}
        title="No receipt attachments connected yet"
        description="This is a polished frontend-only version, so receipt upload and OCR can be plugged in later when the backend is ready."
      />

      <Modal
        open={openModal}
        onClose={() => {
          setOpenModal(false);
          setErrors({});
        }}
        title="Add new expense"
        description="Capture a spending entry and instantly refresh the charts and budget calculations."
      >
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
          <FormField
            label="Expense title"
            value={form.title}
            onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
            error={errors.title}
            placeholder="Groceries, rent, recharge"
          />
          <FormField
            label="Amount"
            type="number"
            value={form.amount}
            onChange={(event) => setForm((current) => ({ ...current, amount: event.target.value }))}
            error={errors.amount}
            placeholder="Enter amount"
          />
          <FormField
            as="select"
            label="Category"
            value={form.category}
            onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}
            options={expenseCategories.map((item) => ({ value: item, label: item }))}
          />
          <FormField
            as="select"
            label="Wallet"
            value={form.accountId}
            onChange={(event) => setForm((current) => ({ ...current, accountId: event.target.value }))}
            options={accounts.map((account) => ({ value: account.id, label: account.name }))}
          />
          <FormField
            label="Date"
            type="date"
            value={form.date}
            onChange={(event) => setForm((current) => ({ ...current, date: event.target.value }))}
          />
          <div className="sm:col-span-2">
            <FormField
              as="textarea"
              label="Note"
              value={form.note}
              onChange={(event) => setForm((current) => ({ ...current, note: event.target.value }))}
              placeholder="Add a short note if needed"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-3">
            <Button variant="outline" onClick={() => setOpenModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gradient">
              Save expense
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
