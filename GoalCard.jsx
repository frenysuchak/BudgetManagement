import { CalendarDays, Target } from 'lucide-react';
import { getGoalProgress } from '../../lib/finance';
import { daysUntil, formatCurrency, formatDate, formatPercent } from '../../lib/utils';
import Badge from '../ui/Badge';
import Card from '../ui/Card';
import ProgressBar from '../ui/ProgressBar';

export default function GoalCard({ goal }) {
  const progress = getGoalProgress(goal);

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="inline-flex rounded-2xl bg-brand-50 p-3 text-brand-700">
            <Target className="h-5 w-5" />
          </div>
          <h3 className="mt-4 text-xl font-bold text-slate-950">{goal.title}</h3>
          <p className="mt-1 text-sm text-slate-500">{goal.strategy}</p>
        </div>
        <Badge variant={progress >= 80 ? 'success' : 'info'}>{formatPercent(progress)}</Badge>
      </div>
      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between text-sm font-semibold text-slate-600">
          <span>{formatCurrency(goal.currentAmount)} saved</span>
          <span>{formatCurrency(goal.targetAmount)} target</span>
        </div>
        <ProgressBar tone={progress > 85 ? 'success' : 'brand'} value={progress} />
      </div>
      <div className="mt-5 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
        <div className="rounded-2xl bg-slate-50 p-3">
          <p className="font-semibold text-slate-900">Monthly contribution</p>
          <p className="mt-1">{formatCurrency(goal.monthlyContribution)}</p>
        </div>
        <div className="rounded-2xl bg-slate-50 p-3">
          <p className="flex items-center gap-2 font-semibold text-slate-900">
            <CalendarDays className="h-4 w-4 text-brand-600" />
            Due {formatDate(goal.dueDate)}
          </p>
          <p className="mt-1">{daysUntil(goal.dueDate)} days remaining</p>
        </div>
      </div>
    </Card>
  );
}
