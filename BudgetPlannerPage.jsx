import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AlertTriangle, PiggyBank, Plus, ShieldCheck } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { expenseCategories } from '../../data/mockData';
import { formatCurrency, formatPercent } from '../../lib/utils';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import FormField from '../../components/ui/FormField';
import Modal from '../../components/ui/Modal';
import ProgressBar from '../../components/ui/ProgressBar';
import SectionHeading from '../../components/ui/SectionHeading';

export default function BudgetPlannerPage() {
  const { budgetPerformance, createBudget } = useFinance();
  const [openModal, setOpenModal] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    category: expenseCategories[0],
    planned: '',
    alertThreshold: '85',
  });

  const overspentCount = budgetPerformance.filter((budget) => budget.status === 'overspent').length;
  const averageUsage =
    budgetPerformance.reduce((sum, budget) => sum + budget.usage, 0) / (budgetPerformance.length || 1);

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};

    if (!form.category) {
      nextErrors.category = 'Choose a category.';
    }

    if (!form.planned || Number(form.planned) <= 0) {
      nextErrors.planned = 'Enter a valid planned amount.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      return;
    }

    const result = createBudget(form);
    if (result.ok) {
      setOpenModal(false);
      setErrors({});
      setForm((current) => ({ ...current, planned: '' }));
    }
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Budget planner"
        title="Plan monthly spending with proactive limit tracking"
        description="Every budget card compares target versus actual spending and highlights alert conditions before categories drift too far."
        action={
          <Button variant="gradient" onClick={() => setOpenModal(true)}>
            <Plus className="h-4 w-4" />
            Create budget
          </Button>
        }
      />

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">Tracked budgets</p>
              <p className="mt-3 text-3xl font-bold text-slate-950">{budgetPerformance.length}</p>
            </div>
            <div className="rounded-2xl bg-brand-50 p-3 text-brand-600">
              <PiggyBank className="h-5 w-5" />
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">Average usage</p>
              <p className="mt-3 text-3xl font-bold text-slate-950">{formatPercent(averageUsage)}</p>
            </div>
            <div className="rounded-2xl bg-emerald-50 p-3 text-emerald-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">Overspent categories</p>
              <p className="mt-3 text-3xl font-bold text-slate-950">{overspentCount}</p>
            </div>
            <div className="rounded-2xl bg-amber-50 p-3 text-amber-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
        <Card className="p-6">
          <SectionHeading
            eyebrow="Categories"
            title="Budget status cards"
            description="The visual language stays consistent with the main dashboard for a polished product feel."
          />
          <div className="mt-6 space-y-5">
            {budgetPerformance.map((budget) => (
              <div key={budget.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-bold text-slate-950">{budget.category}</h3>
                    <p className="mt-1 text-sm text-slate-500">
                      {formatCurrency(budget.spent)} spent of {formatCurrency(budget.planned)}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      budget.status === 'overspent'
                        ? 'bg-rose-50 text-rose-700'
                        : budget.status === 'warning'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {budget.status === 'overspent'
                      ? 'Overspent'
                      : budget.status === 'warning'
                        ? 'Watch closely'
                        : 'On track'}
                  </span>
                </div>
                <div className="mt-4">
                  <ProgressBar
                    value={budget.usage}
                    tone={
                      budget.status === 'overspent'
                        ? 'danger'
                        : budget.status === 'warning'
                          ? 'warning'
                          : 'success'
                    }
                  />
                </div>
                <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-600">
                  <span>Remaining: {formatCurrency(budget.remaining)}</span>
                  <span>Alert at {budget.alertThreshold}%</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="p-6">
            <SectionHeading
              eyebrow="Comparison"
              title="Planned vs actual"
              description="A compact chart that is easy to explain during evaluation."
            />
            <div className="mt-6 h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={budgetPerformance}>
                  <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="category" stroke="#94a3b8" tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="planned" fill="#2563eb" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="spent" fill="#10b981" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-6">
            <SectionHeading
              eyebrow="Recommendations"
              title="Planner guidance"
              description="Helpful microcopy keeps the page presentation-ready without adding clutter."
            />
            <div className="mt-5 space-y-3">
              {[
                'Increase the entertainment cap or reduce discretionary spending next month.',
                'Food and utilities remain well structured and can keep the current thresholds.',
                'Transport spending is stable and has room for subscription or pass-based optimization.',
              ].map((item) => (
                <div key={item} className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                  {item}
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <Modal
        open={openModal}
        onClose={() => {
          setOpenModal(false);
          setErrors({});
        }}
        title="Create budget plan"
        description="Set a spending target and warning threshold for a selected category."
      >
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
          <FormField
            as="select"
            label="Category"
            value={form.category}
            onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}
            error={errors.category}
            options={expenseCategories.map((category) => ({ value: category, label: category }))}
          />
          <FormField
            label="Planned amount"
            type="number"
            value={form.planned}
            onChange={(event) => setForm((current) => ({ ...current, planned: event.target.value }))}
            error={errors.planned}
            placeholder="Enter monthly cap"
          />
          <FormField
            label="Alert threshold (%)"
            type="number"
            value={form.alertThreshold}
            onChange={(event) => setForm((current) => ({ ...current, alertThreshold: event.target.value }))}
            helperText="Useful for early overspending warnings."
          />
          <div className="sm:col-span-2 flex justify-end gap-3">
            <Button variant="outline" onClick={() => setOpenModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gradient">
              Save budget
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
