import { cn } from '../../lib/utils';

export default function SectionHeading({ action, className, eyebrow, title, description }) {
  return (
    <div className={cn('flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div>
        {eyebrow ? (
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-600">{eyebrow}</p>
        ) : null}
        <h2 className="mt-2 text-2xl font-bold text-slate-950">{title}</h2>
        {description ? <p className="mt-2 max-w-2xl text-sm text-slate-500">{description}</p> : null}
      </div>
      {action ? <div>{action}</div> : null}
    </div>
  );
}
