import { ArrowUpRight } from 'lucide-react';
import Card from './Card';

const accentMap = {
  primary: 'from-brand-500/18 to-brand-100',
  success: 'from-emerald-500/18 to-emerald-100',
  warning: 'from-amber-500/18 to-amber-100',
  violet: 'from-violet-500/18 to-violet-100',
};

export default function StatCard({
  icon: Icon,
  label,
  value,
  helper,
  change,
  accent = 'primary',
}) {
  return (
    <Card
      className={`overflow-hidden bg-gradient-to-br ${
        accentMap[accent] ?? accentMap.primary
      } p-5`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-3 text-3xl font-bold text-slate-950">{value}</p>
          <p className="mt-2 text-sm text-slate-500">{helper}</p>
        </div>
        <div className="rounded-2xl bg-white p-3 text-brand-600 shadow-sm">
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-xs font-semibold text-slate-700">
        <ArrowUpRight className="h-3.5 w-3.5" />
        {change}
      </div>
    </Card>
  );
}
