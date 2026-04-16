import { classNames } from '../../lib/utils';

const styles = {
  primary:
    'bg-slate-950 text-white shadow-[0_16px_45px_rgba(15,23,42,0.22)] hover:bg-slate-800',
  gradient:
    'bg-[linear-gradient(135deg,#4d73ff,#745cff)] text-white shadow-[0_18px_45px_rgba(77,115,255,0.32)] hover:scale-[1.01]',
  subtle:
    'border border-white/10 bg-white/10 text-white hover:bg-white/15',
  secondary:
    'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-white hover:text-slate-900',
  ghost:
    'border border-slate-200 bg-white text-slate-700 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700',
  outline:
    'border border-slate-200 bg-white text-slate-900 hover:border-brand-200 hover:bg-brand-50',
  danger:
    'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100',
};

const sizeMap = {
  sm: 'px-3 py-2 text-sm',
  md: 'px-4 py-3 text-sm',
  lg: 'px-5 py-3.5 text-base',
};

export default function Button({
  children,
  className,
  type = 'button',
  variant = 'primary',
  size = 'md',
  disabled = false,
  ...props
}) {
  return (
    <button
      type={type}
      className={classNames(
        'inline-flex items-center justify-center gap-2 rounded-2xl font-semibold transition focus:ring-4 focus:ring-brand-100 disabled:cursor-not-allowed disabled:opacity-60',
        sizeMap[size] ?? sizeMap.md,
        styles[variant],
        className,
      )}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
