// ============================================================
// WealthOS — Insights Panel (Rules Engine Display)
// ============================================================

'use client';

import { usePortfolio } from '@/lib/store';
import { analyzePortfolio } from '@/lib/rules-engine';
import { InsightSeverity } from '@/lib/types';

const SEVERITY_ICONS: Record<InsightSeverity, string> = {
  info: '💡',
  warning: '⚠️',
  danger: '🚨',
  success: '✅',
};

export default function InsightsPanel() {
  const { assets, sips, isLoading } = usePortfolio();

  if (isLoading) {
    return (
      <div className="glass-card p-6">
        <div className="shimmer h-32 rounded-xl" />
      </div>
    );
  }

  const insights = analyzePortfolio(assets, sips);

  if (insights.length === 0) {
    return (
      <div className="glass-card p-6 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
        <h3
          className="text-sm font-semibold uppercase tracking-wider mb-4"
          style={{ color: 'var(--text-secondary)' }}
        >
          Portfolio Insights
        </h3>
        <div className="flex items-center gap-3 py-4">
          <span className="text-2xl">✅</span>
          <div>
            <p className="font-medium" style={{ color: 'var(--text-primary)' }}>
              Portfolio looks great!
            </p>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              No issues detected with your current allocation.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card p-6 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
      <div className="flex items-center justify-between mb-4">
        <h3
          className="text-sm font-semibold uppercase tracking-wider"
          style={{ color: 'var(--text-secondary)' }}
        >
          Portfolio Insights
        </h3>
        <span
          className="text-xs px-2 py-1 rounded-full"
          style={{
            background: 'var(--bg-primary)',
            color: 'var(--text-muted)',
          }}
        >
          {insights.length} alert{insights.length !== 1 ? 's' : ''}
        </span>
      </div>

      <div className="flex flex-col gap-3">
        {insights.map((insight) => (
          <div
            key={insight.id}
            className={`insight-card severity-${insight.severity}`}
          >
            <div className="flex items-start gap-3">
              <span className="text-lg mt-0.5">
                {SEVERITY_ICONS[insight.severity]}
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>
                  {insight.title}
                </p>
                <p
                  className="text-xs mt-1 leading-relaxed"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {insight.description}
                </p>
                <span
                  className="category-tag mt-2"
                  style={{
                    background: 'var(--bg-primary)',
                    color: 'var(--text-muted)',
                  }}
                >
                  {insight.category}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
