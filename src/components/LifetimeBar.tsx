interface LifetimeBarProps {
  percentUsed: number;
  label: string;
  showLabel?: boolean;
}

function barGradient(pct: number): string {
  if (pct > 100) return 'from-red-600 to-red-500';
  if (pct >= 80) return 'from-orange-500 to-orange-400';
  if (pct >= 60) return 'from-yellow-500 to-yellow-400';
  return 'from-eco to-eco-light';
}

function textColor(pct: number): string {
  if (pct > 100) return 'text-red-400';
  if (pct >= 80) return 'text-orange-400';
  if (pct >= 60) return 'text-yellow-400';
  return 'text-eco-light';
}

export default function LifetimeBar({ percentUsed, label, showLabel = true }: LifetimeBarProps) {
  const cappedWidth = Math.min(percentUsed, 100);
  const tc = textColor(percentUsed);

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-white/50">Lifetime used</span>
        <span className={`font-bold tabular-nums ${tc}`}>{percentUsed.toFixed(0)}%</span>
      </div>
      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${barGradient(percentUsed)} transition-all duration-700`}
          style={{ width: `${cappedWidth}%` }}
        />
      </div>
      {showLabel && (
        <p className={`text-[11px] leading-snug ${tc} opacity-80`}>{label}</p>
      )}
    </div>
  );
}
