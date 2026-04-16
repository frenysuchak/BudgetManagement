export default function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 via-indigo-500 to-accent-500 text-lg font-black text-white shadow-[0_20px_40px_rgba(37,99,235,0.35)]">
        SB
      </div>
      <div>
        <p className="font-display text-sm font-bold text-white">SmartBudgetSystem</p>
        <p className="text-xs text-slate-400">Digital wallet and finance control</p>
      </div>
    </div>
  );
}
