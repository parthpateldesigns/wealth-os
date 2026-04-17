// ============================================================
// WealthOS — Net Worth Hero Card
// ============================================================

'use client';

import { usePortfolio } from '@/lib/store';
import { formatINR, formatPercent, pnlColor } from '@/lib/formatters';

export default function NetWorthCard() {
  const { assets, isLoading } = usePortfolio();

  if (isLoading) {
    return (
      <div className="gradient-border p-8 pulse-glow">
        <div className="shimmer h-6 w-32 rounded mb-4" />
        <div className="shimmer h-12 w-64 rounded" />
      </div>
    );
  }

  const totalInvested = assets.reduce((s, a) => s + a.investedAmount, 0);
  const totalCurrent = assets.reduce((s, a) => s + a.currentValue, 0);
  const totalPnL = totalCurrent - totalInvested;
  const pnlPercent = totalInvested > 0 ? (totalPnL / totalInvested) * 100 : 0;

  return (
    <div className="gradient-border p-8 pulse-glow animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        {/* Left: Net Worth */}
        <div>
          <p
            className="text-xs font-medium uppercase tracking-wider mb-2"
            style={{ color: 'var(--text-muted)' }}
          >
            Total Net Worth
          </p>
          <h2
            className="text-4xl md:text-5xl font-bold font-mono-num gradient-text"
            style={{ letterSpacing: '-0.03em' }}
          >
            {formatINR(totalCurrent)}
          </h2>
          <div className="flex items-center gap-3 mt-3">
            <span className={totalPnL >= 0 ? 'badge-profit' : 'badge-loss'}>
              {formatPercent(pnlPercent)}
            </span>
            <span
              className={`text-sm font-mono-num ${pnlColor(totalPnL)}`}
            >
              {totalPnL >= 0 ? '+' : ''}
              {formatINR(totalPnL)}
            </span>
          </div>
        </div>

        {/* Right: Quick Stats */}
        <div className="flex gap-6">
          <div>
            <p
              className="text-xs uppercase tracking-wider mb-1"
              style={{ color: 'var(--text-muted)' }}
            >
              Invested
            </p>
            <p className="text-lg font-mono-num font-semibold">
              {formatINR(totalInvested, true)}
            </p>
          </div>
          <div>
            <p
              className="text-xs uppercase tracking-wider mb-1"
              style={{ color: 'var(--text-muted)' }}
            >
              Assets
            </p>
            <p className="text-lg font-semibold">{assets.length}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
