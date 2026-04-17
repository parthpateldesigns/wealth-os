// ============================================================
// WealthOS — AI Portfolio Insights (OpenAI)
// ============================================================
// Sends portfolio data to the /api/insights route which
// proxies to OpenAI, then displays the analysis.

'use client';

import { useState } from 'react';
import { usePortfolio } from '@/lib/store';
import {
  ASSET_TYPE_LABELS,
  CATEGORY_LABELS,
  STOCK_CATEGORY_LABELS,
  PLATFORM_LABELS,
  FundCategory,
  StockCategory,
  Platform,
} from '@/lib/types';

export default function AIInsights() {
  const { assets, sips } = usePortfolio();
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    setIsLoading(true);
    setError(null);
    setAnalysis(null);

    // Build structured portfolio summary
    const totalInvested = assets.reduce((s, a) => s + a.investedAmount, 0);
    const totalCurrent = assets.reduce((s, a) => s + a.currentValue, 0);

    const portfolioSummary = {
      totalNetWorth: totalCurrent,
      totalInvested,
      totalPnL: totalCurrent - totalInvested,
      assets: assets.map((a) => ({
        name: a.name,
        type: ASSET_TYPE_LABELS[a.type],
        category: a.category ? CATEGORY_LABELS[a.category as FundCategory] : undefined,
        stockCategory: a.stockCategory ? STOCK_CATEGORY_LABELS[a.stockCategory as StockCategory] : undefined,
        platform: a.platform ? PLATFORM_LABELS[a.platform as Platform] : undefined,
        invested: a.investedAmount,
        current: a.currentValue,
        returnPercent:
          a.investedAmount > 0
            ? (((a.currentValue - a.investedAmount) / a.investedAmount) * 100).toFixed(1) + '%'
            : 'N/A',
      })),
      activeSIPs: sips
        .filter((s) => s.isActive)
        .map((s) => ({
          fund: s.fundName,
          monthly: s.monthlyAmount,
          category: s.category ? CATEGORY_LABELS[s.category as FundCategory] : undefined,
        })),
    };

    try {
      const res = await fetch('/api/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(portfolioSummary),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to get insights');
      }

      const data = await res.json();
      setAnalysis(data.analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="glass-card p-6 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
      <div className="flex items-center justify-between mb-4">
        <h3
          className="text-sm font-semibold uppercase tracking-wider"
          style={{ color: 'var(--text-secondary)' }}
        >
          AI Analysis
        </h3>
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
          Powered by GPT
        </span>
      </div>

      {!analysis && !isLoading && (
        <div className="text-center py-6">
          <p
            className="text-sm mb-4"
            style={{ color: 'var(--text-secondary)' }}
          >
            Get a personalized analysis of your portfolio with AI-powered insights
            on risk, diversification, and optimization.
          </p>
          <button
            onClick={handleAnalyze}
            className="btn-primary"
            disabled={assets.length === 0}
          >
            <span>✨</span>
            Explain My Portfolio
          </button>
        </div>
      )}

      {isLoading && (
        <div className="py-6">
          <div className="flex items-center gap-3 mb-4">
            <div
              className="w-2 h-2 rounded-full animate-pulse"
              style={{ background: 'var(--accent-emerald)' }}
            />
            <span className="text-sm cursor-blink" style={{ color: 'var(--text-secondary)' }}>
              Analyzing your portfolio
            </span>
          </div>
          <div className="space-y-2">
            <div className="shimmer h-4 rounded w-full" />
            <div className="shimmer h-4 rounded w-4/5" />
            <div className="shimmer h-4 rounded w-3/5" />
          </div>
        </div>
      )}

      {error && (
        <div className="py-4">
          <div className="insight-card severity-danger">
            <p className="text-sm" style={{ color: 'var(--loss)' }}>
              {error}
            </p>
          </div>
          <button
            onClick={handleAnalyze}
            className="btn-secondary mt-3"
          >
            Try Again
          </button>
        </div>
      )}

      {analysis && (
        <div className="py-2">
          <div
            className="text-sm leading-relaxed whitespace-pre-wrap"
            style={{ color: 'var(--text-secondary)' }}
          >
            {analysis.split('\n').map((line, i) => {
              // Style headings in the AI response
              if (line.startsWith('**') && line.endsWith('**')) {
                return (
                  <p
                    key={i}
                    className="font-semibold mt-4 mb-1"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {line.replace(/\*\*/g, '')}
                  </p>
                );
              }
              if (line.startsWith('🟢') || line.startsWith('🟡') || line.startsWith('🔴') || line.startsWith('•') || line.startsWith('-')) {
                return (
                  <p key={i} className="ml-2 my-0.5">
                    {line}
                  </p>
                );
              }
              return <p key={i} className="my-1">{line}</p>;
            })}
          </div>
          <button
            onClick={handleAnalyze}
            className="btn-secondary mt-4"
          >
            <span>🔄</span>
            Re-analyze
          </button>
        </div>
      )}
    </div>
  );
}
