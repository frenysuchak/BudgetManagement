export default function LoadingPanel({ lines = 4, dark = false }) {
  return (
    <div className={`space-y-3 ${dark ? 'text-white' : 'text-slate-700'}`}>
      {Array.from({ length: lines }).map((_, index) => (
        <div
          key={index}
          className={`h-4 animate-pulse rounded-full ${
            dark ? 'bg-white/12' : 'bg-slate-200'
          }`}
          style={{ width: `${100 - index * 10}%` }}
        />
      ))}
    </div>
  );
}
