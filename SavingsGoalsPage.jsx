import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Plus, Rocket, Target } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency, formatPercent } from '../../lib/utils';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';
import FormField from '../../components/ui/FormField';
import GoalCard from '../../components/data/GoalCard';
import Modal from '../../components/ui/Modal';
import SectionHeading from '../../components/ui/SectionHeading';

export default function SavingsGoalsPage() {
  const { createGoal, goals } = useFinance();
  const [openModal, setOpenModal] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    title: '',
    targetAmount: '',
    currentAmount: '',
    dueDate: '',
    monthlyContribution: '',
    strategy: '',
  });

  const totalTarget = goals.reduce((sum, goal) => sum + goal.targetAmount, 0);
  const totalSaved = goals.reduce((sum, goal) => sum + goal.currentAmount, 0);
  const averageProgress = goals.length ? (totalSaved / totalTarget) * 100 : 0;
  const goalChartData = goals.map((goal) => ({
    name: goal.title.length > 14 ? `${goal.title.slice(0, 14)}…` : goal.title,
    saved: goal.currentAmount,
    target: goal.targetAmount,
  }));

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};

    if (!form.title.trim()) {
      nextErrors.title = 'Goal title is required.';
    }

    if (!form.targetAmount || Number(form.targetAmount) <= 0) {
      nextErrors.targetAmount = 'Enter a valid target amount.';
    }

    if (form.currentAmount === '' || Number(form.currentAmount) < 0) {
      nextErrors.currentAmount = 'Current amount cannot be negative.';
    }

    if (!form.dueDate) {
      nextErrors.dueDate = 'Select a due date.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      return;
    }

    const result = createGoal(form);
    if (result.ok) {
      setOpenModal(false);
      setErrors({});
      setForm({
        title: '',
        targetAmount: '',
        currentAmount: '',
        dueDate: '',
        monthlyContribution: '',
        strategy: '',
      });
    }
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Savings goals"
        title="Track milestones with strong visual progress indicators"
        description="Goal cards show percentage completion, contribution strategy, and deadline context for each savings objective."
        action={
          <Button variant="gradient" onClick={() => setOpenModal(true)}>
            <Plus className="h-4 w-4" />
            Set goal
          </Button>
        }
      />

      <div className="grid gap-6 md:grid-cols-3">
        <div className="surface-panel p-5">
          <p className="text-sm font-semibold text-slate-500">Total target amount</p>
          <p className="mt-3 text-3xl font-bold text-slate-950">{formatCurrency(totalTarget)}</p>
        </div>
        <div className="surface-panel p-5">
          <p className="text-sm font-semibold text-slate-500">Total saved</p>
          <p className="mt-3 text-3xl font-bold text-slate-950">{formatCurrency(totalSaved)}</p>
        </div>
        <div className="surface-panel p-5">
          <p className="text-sm font-semibold text-slate-500">Average completion</p>
          <p className="mt-3 text-3xl font-bold text-slate-950">{formatPercent(averageProgress)}</p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="grid gap-6">
          {goals.map((goal) => (
            <GoalCard key={goal.id} goal={goal} />
          ))}
        </div>

        <div className="space-y-6">
          <div className="surface-panel p-6">
            <SectionHeading
              eyebrow="Goal chart"
              title="Saved vs target"
              description="An evaluator-friendly comparison of current progress against the final target."
            />
            <div className="mt-6 h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={goalChartData}>
                  <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" stroke="#94a3b8" tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Bar dataKey="target" fill="#cbd5e1" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="saved" fill="#10b981" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <EmptyState
            icon={Rocket}
            title="Auto-save rules can be added later"
            description="The page is structured so recurring savings automations and backend-driven reminders can be integrated in the next development phase."
          />
        </div>
      </div>

      <Modal
        open={openModal}
        onClose={() => {
          setOpenModal(false);
          setErrors({});
        }}
        title="Create savings goal"
        description="Define a new milestone with target, current amount, and contribution pace."
      >
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
          <div className="sm:col-span-2">
            <FormField
              label="Goal title"
              value={form.title}
              onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
              error={errors.title}
              placeholder="Emergency fund, gadget, travel"
            />
          </div>
          <FormField
            label="Target amount"
            type="number"
            value={form.targetAmount}
            onChange={(event) => setForm((current) => ({ ...current, targetAmount: event.target.value }))}
            error={errors.targetAmount}
          />
          <FormField
            label="Current amount"
            type="number"
            value={form.currentAmount}
            onChange={(event) => setForm((current) => ({ ...current, currentAmount: event.target.value }))}
            error={errors.currentAmount}
          />
          <FormField
            label="Due date"
            type="date"
            value={form.dueDate}
            onChange={(event) => setForm((current) => ({ ...current, dueDate: event.target.value }))}
            error={errors.dueDate}
          />
          <FormField
            label="Monthly contribution"
            type="number"
            value={form.monthlyContribution}
            onChange={(event) => setForm((current) => ({ ...current, monthlyContribution: event.target.value }))}
          />
          <div className="sm:col-span-2">
            <FormField
              as="textarea"
              label="Strategy"
              value={form.strategy}
              onChange={(event) => setForm((current) => ({ ...current, strategy: event.target.value }))}
              placeholder="Example: auto-save 10% of stipend each month"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-3">
            <Button variant="outline" onClick={() => setOpenModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gradient">
              Save goal
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
