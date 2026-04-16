import { ShieldCheck, TrendingUp } from 'lucide-react';
import { getInvestmentReturn } from '../../lib/finance';
import { formatCurrency, formatPercent } from '../../lib/utils';
import Badge from '../ui/Badge';
import Card from '../ui/Card';

export default function InvestmentCard({ investment }) {
  const profit = getInvestmentReturn(investment);
  const returnRate = (profit / investment.amountInvested) * 100;

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-brand-600">{investment.type}</p>
          <h3 className="mt-1 text-xl font-bold text-slate-950">{investment.name}</h3>
          <p className="mt-2 text-sm text-slate-500">{investment.allocationHint}</p>
        </div>
        <div className="rounded-2xl bg-slate-100 p-3 text-slate-700">
          <TrendingUp className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-slate-50 p-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Invested</p>
          <p className="mt-2 text-lg font-bold text-slate-950">{formatCurrency(investment.amountInvested)}</p>
        </div>
        <div className="rounded-2xl bg-slate-50 p-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Current value</p>
          <p className="mt-2 text-lg font-bold text-slate-950">{formatCurrency(investment.currentValue)}</p>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between">
        <Badge variant={profit >= 0 ? 'success' : 'danger'}>
          {profit >= 0 ? '+' : ''}
          {formatCurrency(profit)}
        </Badge>
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          {investment.risk} risk
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between rounded-2xl bg-slate-950 px-4 py-3 text-white">
        <span className="text-sm text-white/70">Estimated return rate</span>
        <span className="font-semibold">
          {formatPercent(returnRate)} | {formatPercent(investment.expectedAnnualReturn)} yearly
        </span>
      </div>
    </Card>
  );
}
