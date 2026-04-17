// ============================================================
// WealthOS — Single Page App with Category Tabs
// ============================================================
// Clean tab-based layout:
// Overview | Mutual Funds | Indian Stocks | US Stocks |
// Fixed Income | Crypto | SIPs

'use client';

import { useState, useMemo, useEffect } from 'react';
import { usePortfolio } from '@/lib/store';
import { formatINR, formatPercent, pnlColor } from '@/lib/formatters';
import {
  Asset,
  AssetType,
  ASSET_TYPE_LABELS,
  CATEGORY_LABELS,
  STOCK_CATEGORY_LABELS,
  STOCK_CATEGORY_ICONS,
  PLATFORM_LABELS,
  PLATFORM_COLORS,
  ASSET_TYPE_COLORS,
  getAssetChartKey,
  getChartLabel,
  FundCategory,
  StockCategory,
  Platform,
} from '@/lib/types';
import AllocationChart from '@/components/AllocationChart';
import NetWorthTrend from '@/components/NetWorthTrend';
import InsightsPanel from '@/components/InsightsPanel';
import AIInsights from '@/components/AIInsights';
import AssetForm from '@/components/AssetForm';
import SIPForm from '@/components/SIPForm';
import SIPTable from '@/components/SIPTable';
import ExportCSV from '@/components/ExportCSV';
import ThemeToggle from '@/components/ThemeToggle';

// ── Tab definitions ──
type TabId = 'overview' | 'mutual_fund' | 'stock' | 'us_stock' | 'fixed_income' | 'crypto' | 'sips';

const TABS: { id: TabId; label: string; icon: string }[] = [
  { id: 'overview', label: 'Overview', icon: '📊' },
  { id: 'mutual_fund', label: 'Mutual Funds', icon: '📈' },
  { id: 'stock', label: 'Indian Stocks', icon: '🏷️' },
  { id: 'us_stock', label: 'US Stocks', icon: '🇺🇸' },
  { id: 'fixed_income', label: 'Fixed Income', icon: '🏛️' },
  { id: 'crypto', label: 'Crypto', icon: '₿' },
  { id: 'sips', label: 'SIPs', icon: '🔄' },
];

// ── Helper: Summary Card ──
function SummaryCards({ assets, label }: { assets: Asset[]; label: string }) {
  const invested = assets.reduce((s, a) => s + a.investedAmount, 0);
  const current = assets.reduce((s, a) => s + a.currentValue, 0);
  const pnl = current - invested;
  const pnlPct = invested > 0 ? (pnl / invested) * 100 : 0;

  return (
    <div className="summary-row">
      <div className="summary-card">
        <p className="summary-label">Invested</p>
        <p className="summary-value font-mono-num">{formatINR(invested)}</p>
      </div>
      <div className="summary-card">
        <p className="summary-label">Current Value</p>
        <p className="summary-value font-mono-num" style={{ color: 'var(--accent-emerald)' }}>
          {formatINR(current)}
        </p>
      </div>
      <div className="summary-card">
        <p className="summary-label">P&L</p>
        <p className={`summary-value font-mono-num ${pnlColor(pnl)}`}>
          {pnl >= 0 ? '+' : ''}{formatINR(pnl)}
        </p>
      </div>
      <div className="summary-card">
        <p className="summary-label">Returns</p>
        <span className={pnl >= 0 ? 'badge-profit' : 'badge-loss'} style={{ fontSize: '0.85rem' }}>
          {formatPercent(pnlPct)}
        </span>
      </div>
    </div>
  );
}

// ── Helper: Asset Row ──
function AssetRow({ asset, onDelete }: { asset: Asset; onDelete: () => void }) {
  const pnl = asset.currentValue - asset.investedAmount;
  const pnlPct = asset.investedAmount > 0 ? (pnl / asset.investedAmount) * 100 : 0;
  const [confirming, setConfirming] = useState(false);

  const handleDelete = () => {
    if (confirming) {
      onDelete();
    } else {
      setConfirming(true);
      setTimeout(() => setConfirming(false), 3000);
    }
  };

  return (
    <tr>
      <td>
        <div>
          <span className="font-medium text-sm">{asset.name}</span>
          {asset.ticker && (
            <span className="text-xs font-mono-num ml-2" style={{ color: 'var(--text-muted)' }}>
              {asset.ticker}
            </span>
          )}
          {asset.series && (
            <span className="text-xs ml-2" style={{ color: 'var(--text-muted)' }}>
              {asset.series}
            </span>
          )}
        </div>
      </td>
      <td className="text-right font-mono-num text-sm">{asset.quantity ?? '—'}</td>
      <td className="text-right font-mono-num text-sm">{formatINR(asset.investedAmount)}</td>
      <td className="text-right font-mono-num text-sm">{formatINR(asset.currentValue)}</td>
      <td className={`text-right font-mono-num text-sm ${pnlColor(pnl)}`}>
        {pnl >= 0 ? '+' : ''}{formatINR(pnl)}
      </td>
      <td className="text-right">
        <span className={pnl >= 0 ? 'badge-profit' : 'badge-loss'}>{formatPercent(pnlPct)}</span>
      </td>
      <td className="text-right">
        <button onClick={handleDelete} className="btn-danger text-xs">
          {confirming ? 'Confirm?' : '✕'}
        </button>
      </td>
    </tr>
  );
}

// ── Helper: Simple Table ──
function SimpleAssetTable({
  assets,
  deleteAsset,
  categoryColumn,
}: {
  assets: Asset[];
  deleteAsset: (id: string) => void;
  categoryColumn?: string;
}) {
  if (assets.length === 0) {
    return (
      <div className="glass-card p-8 text-center">
        <p style={{ color: 'var(--text-muted)' }}>No assets in this category yet. Use the form below to add.</p>
      </div>
    );
  }

  return (
    <div className="glass-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th className="text-right">Qty</th>
              <th className="text-right">Invested</th>
              <th className="text-right">Current</th>
              <th className="text-right">P&L</th>
              <th className="text-right">Return</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {assets.map((a) => (
              <AssetRow key={a.id} asset={a} onDelete={() => deleteAsset(a.id)} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════
// MAIN PAGE
// ═════════════════════════════════════════════════
export default function HomePage() {
  const { assets, sips, deleteAsset, isLoading } = usePortfolio();
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [showAddForm, setShowAddForm] = useState(false);

  // Close modal on Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowAddForm(false);
    };
    if (showAddForm) document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [showAddForm]);

  // ── Derived data ──
  const totalInvested = assets.reduce((s, a) => s + a.investedAmount, 0);
  const totalCurrent = assets.reduce((s, a) => s + a.currentValue, 0);
  const totalPnL = totalCurrent - totalInvested;
  const pnlPercent = totalInvested > 0 ? (totalPnL / totalInvested) * 100 : 0;

  // Filter helpers
  const mfAssets = useMemo(() => assets.filter((a) => a.type === 'mutual_fund'), [assets]);
  const stockAssets = useMemo(() => assets.filter((a) => a.type === 'stock'), [assets]);
  const usStockAssets = useMemo(() => assets.filter((a) => a.type === 'us_stock'), [assets]);
  const fixedIncomeAssets = useMemo(() => assets.filter((a) => a.type === 'epf' || a.type === 'ppf' || a.type === 'cash'), [assets]);
  const cryptoAssets = useMemo(() => assets.filter((a) => a.type === 'crypto'), [assets]);

  // Stock grouping by platform
  const stocksByPlatform = useMemo(() => {
    const groups: Record<string, Asset[]> = {};
    for (const a of stockAssets) {
      const p = a.platform || 'manual';
      if (!groups[p]) groups[p] = [];
      groups[p].push(a);
    }
    return groups;
  }, [stockAssets]);

  // Tab counts
  const tabCounts: Record<TabId, number> = {
    overview: assets.length,
    mutual_fund: mfAssets.length,
    stock: stockAssets.length,
    us_stock: usStockAssets.length,
    fixed_income: fixedIncomeAssets.length,
    crypto: cryptoAssets.length,
    sips: sips.length,
  };

  if (isLoading) {
    return (
      <div className="py-10">
        <div className="shimmer h-16 rounded-xl mb-6" />
        <div className="shimmer h-12 rounded-xl mb-6" />
        <div className="shimmer h-64 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="py-6 md:py-8">
      {/* ── Top Header ── */}
      <header className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold gradient-text" style={{ letterSpacing: '-0.02em' }}>
            WealthOS
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <ExportCSV />
          <ThemeToggle />
        </div>
      </header>

      {/* ── Net Worth Bar ── */}
      <div className="glass-card px-6 py-5 mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Net Worth
            </p>
            <h2 className="text-3xl md:text-4xl font-bold font-mono-num gradient-text" style={{ letterSpacing: '-0.03em' }}>
              {formatINR(totalCurrent)}
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Invested</p>
              <p className="font-mono-num font-semibold text-sm">{formatINR(totalInvested, true)}</p>
            </div>
            <div className="text-right">
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>P&L</p>
              <p className={`font-mono-num font-semibold text-sm ${pnlColor(totalPnL)}`}>
                {totalPnL >= 0 ? '+' : ''}{formatINR(totalPnL, true)}
              </p>
            </div>
            <span className={totalPnL >= 0 ? 'badge-profit' : 'badge-loss'} style={{ fontSize: '0.85rem' }}>
              {formatPercent(pnlPercent)}
            </span>
          </div>
        </div>
      </div>

      {/* ── Tab Bar ── */}
      <div className="tab-bar-container mb-6">
        <div className="tab-bar">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`tab-item ${activeTab === tab.id ? 'tab-active' : ''}`}
            >
              <span className="tab-icon">{tab.icon}</span>
              <span className="tab-label">{tab.label}</span>
              {tabCounts[tab.id] > 0 && (
                <span className="tab-count">{tabCounts[tab.id]}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ═══════════════════════════════════════════ */}
      {/* TAB CONTENT */}
      {/* ═══════════════════════════════════════════ */}

      {/* ── Overview Tab ── */}
      {activeTab === 'overview' && (
        <div className="space-y-6 animate-fade-in-up">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AllocationChart />
            <NetWorthTrend />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <InsightsPanel />
            <AIInsights />
          </div>
        </div>
      )}

      {/* ── Mutual Funds Tab ── */}
      {activeTab === 'mutual_fund' && (
        <div className="space-y-6 animate-fade-in-up">
          <SummaryCards assets={mfAssets} label="Mutual Funds" />

          {/* Grouped by category */}
          {(() => {
            const byCat: Record<string, Asset[]> = {};
            for (const a of mfAssets) {
              const c = a.category || 'other';
              if (!byCat[c]) byCat[c] = [];
              byCat[c].push(a);
            }

            return Object.entries(byCat).map(([cat, catAssets]) => (
              <div key={cat}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                    {CATEGORY_LABELS[cat as FundCategory] || cat}
                  </span>
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>({catAssets.length})</span>
                </div>
                <SimpleAssetTable assets={catAssets} deleteAsset={deleteAsset} />
              </div>
            ));
          })()}


        </div>
      )}

      {/* ── Indian Stocks Tab ── */}
      {activeTab === 'stock' && (
        <div className="space-y-6 animate-fade-in-up">
          <SummaryCards assets={stockAssets} label="Indian Stocks" />

          {/* Grouped by platform, then by stockCategory */}
          {(['zerodha', 'angelone', 'manual'] as Platform[]).map((plat) => {
            const platAssets = stocksByPlatform[plat];
            if (!platAssets || platAssets.length === 0) return null;

            const platInvested = platAssets.reduce((s, a) => s + a.investedAmount, 0);
            const platCurrent = platAssets.reduce((s, a) => s + a.currentValue, 0);
            const platPnl = platCurrent - platInvested;
            const platPct = platInvested > 0 ? (platPnl / platInvested) * 100 : 0;

            // Sub-group by stockCategory
            const byCat: Record<string, Asset[]> = {};
            for (const a of platAssets) {
              const c = a.stockCategory || 'regular';
              if (!byCat[c]) byCat[c] = [];
              byCat[c].push(a);
            }
            const catOrder: StockCategory[] = ['regular', 'gold_etf', 'silver_etf', 'sgb', 'reit'];

            return (
              <div key={plat} className="glass-card overflow-hidden">
                {/* Platform header */}
                <div className="px-5 py-3 flex items-center justify-between" style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <div className="flex items-center gap-3">
                    <span
                      className="category-tag"
                      style={{
                        background: `${PLATFORM_COLORS[plat]}20`,
                        color: PLATFORM_COLORS[plat],
                        fontWeight: 700,
                        fontSize: '0.75rem',
                      }}
                    >
                      {PLATFORM_LABELS[plat]}
                    </span>
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {platAssets.length} holding{platAssets.length > 1 ? 's' : ''}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs">
                    <span className="font-mono-num">Inv. {formatINR(platInvested, true)}</span>
                    <span className="font-mono-num">Cur. {formatINR(platCurrent, true)}</span>
                    <span className={platPnl >= 0 ? 'badge-profit' : 'badge-loss'}>{formatPercent(platPct)}</span>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Type</th>
                        <th className="text-right">Qty</th>
                        <th className="text-right">Invested</th>
                        <th className="text-right">Current</th>
                        <th className="text-right">P&L</th>
                        <th className="text-right">Return</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {catOrder.map((cat) => {
                        const catAssets = byCat[cat];
                        if (!catAssets) return null;

                        return catAssets.map((asset) => {
                          const pnl = asset.currentValue - asset.investedAmount;
                          const pct = asset.investedAmount > 0 ? (pnl / asset.investedAmount) * 100 : 0;

                          return (
                            <tr key={asset.id}>
                              <td>
                                <div>
                                  <span className="font-medium text-sm">{asset.name}</span>
                                  {asset.ticker && (
                                    <span className="text-xs font-mono-num ml-2" style={{ color: 'var(--text-muted)' }}>
                                      {asset.ticker}
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td>
                                <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                                  <span>{STOCK_CATEGORY_ICONS[cat]}</span>
                                  {STOCK_CATEGORY_LABELS[cat]}
                                </span>
                              </td>
                              <td className="text-right font-mono-num text-sm">{asset.quantity ?? '—'}</td>
                              <td className="text-right font-mono-num text-sm">{formatINR(asset.investedAmount)}</td>
                              <td className="text-right font-mono-num text-sm">{formatINR(asset.currentValue)}</td>
                              <td className={`text-right font-mono-num text-sm ${pnlColor(pnl)}`}>
                                {pnl >= 0 ? '+' : ''}{formatINR(pnl)}
                              </td>
                              <td className="text-right">
                                <span className={pnl >= 0 ? 'badge-profit' : 'badge-loss'}>{formatPercent(pct)}</span>
                              </td>
                              <td className="text-right">
                                <button onClick={() => deleteAsset(asset.id)} className="btn-danger text-xs">✕</button>
                              </td>
                            </tr>
                          );
                        });
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}


        </div>
      )}

      {/* ── US Stocks Tab ── */}
      {activeTab === 'us_stock' && (
        <div className="space-y-6 animate-fade-in-up">
          <SummaryCards assets={usStockAssets} label="US Stocks" />
          <div className="flex items-center gap-2 mb-1">
            <span
              className="category-tag"
              style={{ background: `${PLATFORM_COLORS.indmoney}20`, color: PLATFORM_COLORS.indmoney }}
            >
              INDMoney
            </span>
          </div>
          <SimpleAssetTable assets={usStockAssets} deleteAsset={deleteAsset} />

        </div>
      )}

      {/* ── Fixed Income Tab (EPF + PPF + Cash) ── */}
      {activeTab === 'fixed_income' && (
        <div className="space-y-6 animate-fade-in-up">
          <SummaryCards assets={fixedIncomeAssets} label="Fixed Income" />

          {/* EPF */}
          {(() => {
            const epf = fixedIncomeAssets.filter((a) => a.type === 'epf');
            const ppf = fixedIncomeAssets.filter((a) => a.type === 'ppf');
            const cash = fixedIncomeAssets.filter((a) => a.type === 'cash');

            return (
              <>
                {epf.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
                      🏛️ EPF
                    </p>
                    <SimpleAssetTable assets={epf} deleteAsset={deleteAsset} />
                  </div>
                )}
                {ppf.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
                      🏛️ PPF
                    </p>
                    <SimpleAssetTable assets={ppf} deleteAsset={deleteAsset} />
                  </div>
                )}
                {cash.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
                      💵 Cash / Savings
                    </p>
                    <SimpleAssetTable assets={cash} deleteAsset={deleteAsset} />
                  </div>
                )}
              </>
            );
          })()}


        </div>
      )}

      {/* ── Crypto Tab ── */}
      {activeTab === 'crypto' && (
        <div className="space-y-6 animate-fade-in-up">
          <SummaryCards assets={cryptoAssets} label="Crypto" />
          <div className="flex items-center gap-2 mb-1">
            <span
              className="category-tag"
              style={{ background: `${PLATFORM_COLORS.coinswitch}20`, color: PLATFORM_COLORS.coinswitch }}
            >
              Coinswitch
            </span>
          </div>
          <SimpleAssetTable assets={cryptoAssets} deleteAsset={deleteAsset} />

        </div>
      )}

      {/* ── SIPs Tab ── */}
      {activeTab === 'sips' && (
        <div className="space-y-6 animate-fade-in-up">
          <SIPTable />
          <SIPForm />
        </div>
      )}

      {/* ── Floating Action Button ── */}
      <button
        id="fab-add-investment"
        onClick={() => setShowAddForm(true)}
        className="fab-button"
        title="Add Investment"
        aria-label="Add Investment"
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      </button>

      {/* ── Add Investment Modal Overlay ── */}
      {showAddForm && (
        <div className="modal-overlay" onClick={() => setShowAddForm(false)}>
          <div
            className="modal-content animate-fade-in-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2 className="text-lg font-bold">Add Investment</h2>
              <button
                onClick={() => setShowAddForm(false)}
                className="modal-close-btn"
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <AssetForm />
          </div>
        </div>
      )}
    </div>
  );
}
