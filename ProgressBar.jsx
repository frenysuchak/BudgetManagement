import { clampPercentage, cn } from '../../lib/utils';

const tones = {
  brand: 'from-brand-500 to-indigo-500',
  success: 'from-emerald-500 to-teal-500',
  warning: 'from-amber-400 to-orange-500',
  danger: 'from-rose-500 to-pink-500',
};

export default function ProgressBar({ className, tone = 'brand', value }) {
  return (
    <div className={cn('h-3 w-full overflow-hidden rounded-full bg-slate-100', className)}>
      <div
        className={cn('h-full rounded-full bg-gradient-to-r transition-all duration-500', tones[tone])}
        style={{ width: `${clampPercentage(value)}%` }}
      />
    </div>
  );
}
