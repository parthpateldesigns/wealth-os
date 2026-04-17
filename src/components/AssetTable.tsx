// ============================================================
// WealthOS — Assets Table (Grouped by Type & Broker)
// ============================================================
// Displays all portfolio assets grouped by type.
// Indian stocks are sub-grouped by platform (Zerodha/AngelOne)
// and then by stockCategory.

'use client';

import { useState, useMemo } from 'react';
import { usePortfolio } from '@/lib/store';
import { formatINR, formatPercent, pnlColor } from '@/lib/formatters';
import {
  Asset,
  ASSET_TYPE_LABELS,
  ASSET_TYPE_ICONS,
  CATEGORY_LABELS,
  STOCK_CATEGORY_LABELS,
  STOCK_CATEGORY_ICONS,
  PLATFORM_LABELS,
  PLATFORM_COLORS,
  FundCategory,
  StockCategory,
  Platform,
} from '@/lib/types';

/** Group header with aggregate P&L */
function GroupHeader({
  icon,
  label,
  count,
  invested,
  current,
  badge,
  badgeColor,
}: {
  icon: string;
  label: string;
  count: number;
  invested: number;
  current: number;
  badge?: string;
  badgeColor?: string;
}) {
  const pnl = current - invested;
  const pnlPct = invested > 0 ? (pnl / invested) * 100 : 0;

  return (
    <div
      className="px-5 py-3 flex items-center justify-between flex-wrap gap-2"
      style={{ borderBottom: '1px solid var(--border-color)' }}
    >
      <div className="flex items-center gap-2">
        <span className="text-base">{icon}</span>
        <h4 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
          {label}
        </h4>
        <span
          className="text-xs px-2 py-0.5 rounded-full"
          style={{ background: 'var(--bg-primary)', color: 'var(--text-muted)' }}
        >
          {count}
        </span>
        {badge && (
          <span
            className="category-tag"
            style={{
              background: `${badgeColor}18`,
              color: badgeColor,
            }}
          >
            {badge}
          </span>
        )}
      </div>
      <div className="flex items-center gap-4 text-xs">
        <div>
          <span style={{ color: 'var(--text-muted)' }}>Invested </span>
          <span className="font-mono-num font-medium">{formatINR(invested, true)}</span>
        </div>
        <div>
          <span style={{ color: 'var(--text-muted)' }}>Current </span>
          <span className="font-mono-num font-medium">{formatINR(current, true)}</span>
        </div>
        <span className={pnl >= 0 ? 'badge-profit' : 'badge-loss'}>
          {formatPercent(pnlPct)}
        </span>
      </div>
    </div>
  );
}

/** Sub-group header (within stocks — e.g. "🏷️ Stocks", "🥇 Gold") */
function SubGroupHeader({ icon, label, count }: { icon: string; label: string; count: number }) {
  return (
    <tr>
      <td
        colSpan={8}
        className="px-5 py-2"
        style={{
          background: 'var(--bg-primary)',
          borderBottom: '1px solid var(--border-color)',
        }}
      >
        <div className="flex items-center gap-2">
          <span className="text-sm">{icon}</span>
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            {label}
          </span>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>({count})</span>
        </div>
      </td>
    </tr>
  );
}

/** A single asset row */
function AssetRow({
  asset,
  onDelete,
  isConfirming,
}: {
  asset: Asset;
  onDelete: (id: string) => void;
  isConfirming: boolean;
}) {
  const pnl = asset.currentValue - asset.investedAmount;
  const pnlPct = asset.investedAmount > 0 ? (pnl / asset.investedAmount) * 100 : 0;

  return (
    <tr>
      <td>
        <div className="flex flex-col">
          <span className="font-medium text-sm">{asset.name}</span>
          <div className="flex items-center gap-2">
            {asset.ticker && (
              <span className="text-xs font-mono-num" style={{ color: 'var(--text-muted)' }}>
                {asset.ticker}
              </span>
            )}
            {asset.series && (
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {asset.series}
              </span>
            )}
          </div>
        </div>
      </td>
      <td>
        <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          {asset.type === 'mutual_fund' && asset.category
            ? CATEGORY_LABELS[asset.category as FundCategory]
            : asset.type === 'stock' && asset.stockCategory
            ? STOCK_CATEGORY_LABELS[asset.stockCategory as StockCategory]
            : '—'}
        </span>
      </td>
      <td className="text-right font-mono-num text-sm">
        {asset.quantity != null ? asset.quantity.toLocaleString('en-IN') : '—'}
      </td>
      <td className="text-right font-mono-num text-sm">
        {formatINR(asset.investedAmount)}
      </td>
      <td className="text-right font-mono-num text-sm font-medium">
        {formatINR(asset.currentValue)}
      </td>
      <td className={`text-right font-mono-num text-sm ${pnlColor(pnl)}`}>
        {pnl >= 0 ? '+' : ''}{formatINR(pnl)}
      </td>
      <td className="text-right">
        <span className={pnl >= 0 ? 'badge-profit' : 'badge-loss'}>
          {formatPercent(pnlPct)}
        </span>
      </td>
      <td className="text-right">
        <button onClick={() => onDelete(asset.id)} className="btn-danger">
          {isConfirming ? 'Confirm?' : '✕'}
        </button>
      </td>
    </tr>
  );
}

export default function AssetTable() {
  const { assets, deleteAsset, isLoading } = usePortfolio();
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    if (confirmDelete === id) {
      deleteAsset(id);
      setConfirmDelete(null);
    } else {
      setConfirmDelete(id);
      setTimeout(() => setConfirmDelete(null), 3000);
    }
  };

  // Group assets by type
  const grouped = useMemo(() => {
    const groups: Record<string, Asset[]> = {};
    for (const asset of assets) {
      if (!groups[asset.type]) groups[asset.type] = [];
      groups[asset.type].push(asset);
    }
    return groups;
  }, [assets]);

  // Display order for types
  const typeOrder = ['mutual_fund', 'stock', 'us_stock', 'epf', 'ppf', 'crypto', 'cash'];

  if (isLoading) {
    return (
      <div className="glass-card p-6">
        <div className="shimmer h-64 rounded-xl" />
      </div>
    );
  }

  if (assets.length === 0) {
    return (
      <div className="glass-card p-6 flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-3xl mb-3">📊</p>
          <p style={{ color: 'var(--text-muted)' }}>
            No assets yet. Add your first asset to get started.
          </p>
        </div>
      </div>
    );
  }

  /** Render stock assets grouped by platform, then sub-grouped by stockCategory */
  const renderStockGroup = (stockAssets: Asset[]) => {
    // Group by platform
    const byPlatform: Record<string, Asset[]> = {};
    for (const a of stockAssets) {
      const p = a.platform || 'manual';
      if (!byPlatform[p]) byPlatform[p] = [];
      byPlatform[p].push(a);
    }

    const platformOrder: Platform[] = ['zerodha', 'angelone', 'manual'];

    return platformOrder.map((plat) => {
      const platAssets = byPlatform[plat];
      if (!platAssets || platAssets.length === 0) return null;

      const platInvested = platAssets.reduce((s, a) => s + a.investedAmount, 0);
      const platCurrent = platAssets.reduce((s, a) => s + a.currentValue, 0);

      // Group by stockCategory within this platform
      const byCat: Record<string, Asset[]> = {};
      for (const a of platAssets) {
        const c = a.stockCategory || 'regular';
        if (!byCat[c]) byCat[c] = [];
        byCat[c].push(a);
      }
      const catOrder: StockCategory[] = ['regular', 'gold_etf', 'silver_etf', 'sgb', 'reit'];

      return (
        <div key={plat} className="glass-card overflow-hidden mb-3">
          <GroupHeader
            icon="📈"
            label={`Indian Stocks`}
            count={platAssets.length}
            invested={platInvested}
            current={platCurrent}
            badge={PLATFORM_LABELS[plat]}
            badgeColor={PLATFORM_COLORS[plat]}
          />
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Category</th>
                  <th className="text-right">Qty</th>
                  <th className="text-right">Invested</th>
                  <th className="text-right">Current</th>
                  <th className="text-right">P&amp;L</th>
                  <th className="text-right">Return</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {catOrder.map((cat) => {
                  const catAssets = byCat[cat];
                  if (!catAssets || catAssets.length === 0) return null;
                  return [
                    catOrder.filter(c => byCat[c]?.length).length > 1 && (
                      <SubGroupHeader
                        key={`subhdr-${cat}`}
                        icon={STOCK_CATEGORY_ICONS[cat]}
                        label={STOCK_CATEGORY_LABELS[cat]}
                        count={catAssets.length}
                      />
                    ),
                    ...catAssets.map((asset) => (
                      <AssetRow
                        key={asset.id}
                        asset={asset}
                        onDelete={handleDelete}
                        isConfirming={confirmDelete === asset.id}
                      />
                    )),
                  ];
                })}
              </tbody>
            </table>
          </div>
        </div>
      );
    });
  };

  /** Render a simple group (non-stock) */
  const renderSimpleGroup = (type: string, groupAssets: Asset[]) => {
    const invested = groupAssets.reduce((s, a) => s + a.investedAmount, 0);
    const current = groupAssets.reduce((s, a) => s + a.currentValue, 0);
    const icon = ASSET_TYPE_ICONS[type as keyof typeof ASSET_TYPE_ICONS] || '📦';
    const label = ASSET_TYPE_LABELS[type as keyof typeof ASSET_TYPE_LABELS] || type;

    // Show platform badge for specific types
    const platformBadge =
      type === 'us_stock' ? 'INDMoney' :
      type === 'crypto' ? 'Coinswitch' :
      undefined;
    const platformColor =
      type === 'us_stock' ? PLATFORM_COLORS.indmoney :
      type === 'crypto' ? PLATFORM_COLORS.coinswitch :
      undefined;

    return (
      <div key={type} className="glass-card overflow-hidden">
        <GroupHeader
          icon={icon}
          label={label}
          count={groupAssets.length}
          invested={invested}
          current={current}
          badge={platformBadge}
          badgeColor={platformColor}
        />
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th className="text-right">Qty</th>
                <th className="text-right">Invested</th>
                <th className="text-right">Current</th>
                <th className="text-right">P&amp;L</th>
                <th className="text-right">Return</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {groupAssets.map((asset) => (
                <AssetRow
                  key={asset.id}
                  asset={asset}
                  onDelete={handleDelete}
                  isConfirming={confirmDelete === asset.id}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Total Summary */}
      <div className="glass-card px-5 py-3 flex items-center justify-between">
        <h3
          className="text-sm font-semibold uppercase tracking-wider"
          style={{ color: 'var(--text-secondary)' }}
        >
          Your Assets
          <span
            className="ml-2 text-xs px-2 py-0.5 rounded-full"
            style={{ background: 'var(--bg-primary)', color: 'var(--text-muted)' }}
          >
            {assets.length}
          </span>
        </h3>
      </div>

      {/* Render each type group */}
      {typeOrder.map((type) => {
        const groupAssets = grouped[type];
        if (!groupAssets || groupAssets.length === 0) return null;

        if (type === 'stock') {
          return <div key={type}>{renderStockGroup(groupAssets)}</div>;
        }

        return renderSimpleGroup(type, groupAssets);
      })}
    </div>
  );
}
