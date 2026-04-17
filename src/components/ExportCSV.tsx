// ============================================================
// WealthOS — Export to CSV
// ============================================================
// Client-side CSV generation and download.

'use client';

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

export default function ExportCSV() {
  const { assets, sips } = usePortfolio();

  const exportAssets = () => {
    const headers = ['Name', 'Type', 'Category', 'Platform', 'Ticker', 'Qty', 'Invested (₹)', 'Current Value (₹)', 'P&L (₹)', 'Return (%)'];
    const rows = assets.map((a) => {
      const pnl = a.currentValue - a.investedAmount;
      const pct = a.investedAmount > 0 ? ((pnl / a.investedAmount) * 100).toFixed(2) : '0';
      return [
        a.name,
        ASSET_TYPE_LABELS[a.type],
        a.category
          ? CATEGORY_LABELS[a.category as FundCategory]
          : a.stockCategory
          ? STOCK_CATEGORY_LABELS[a.stockCategory as StockCategory]
          : '',
        a.platform ? PLATFORM_LABELS[a.platform as Platform] : '',
        a.ticker || '',
        a.quantity?.toString() || '',
        a.investedAmount.toString(),
        a.currentValue.toString(),
        pnl.toString(),
        pct,
      ];
    });

    downloadCSV('wealthos_assets.csv', headers, rows);
  };

  const exportSIPs = () => {
    const headers = ['Fund Name', 'Category', 'Monthly Amount (₹)', 'Start Date', 'Current Value (₹)', 'Active'];
    const rows = sips.map((s) => [
      s.fundName,
      s.category ? CATEGORY_LABELS[s.category as FundCategory] : '',
      s.monthlyAmount.toString(),
      s.startDate,
      s.currentValue.toString(),
      s.isActive ? 'Yes' : 'No',
    ]);

    downloadCSV('wealthos_sips.csv', headers, rows);
  };

  return (
    <div className="flex gap-2">
      <button
        onClick={exportAssets}
        className="btn-secondary text-xs"
        disabled={assets.length === 0}
        style={{ padding: '6px 12px' }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        Export Assets
      </button>
      <button
        onClick={exportSIPs}
        className="btn-secondary text-xs"
        disabled={sips.length === 0}
        style={{ padding: '6px 12px' }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        Export SIPs
      </button>
    </div>
  );
}

/** Helper: generate CSV and trigger download */
function downloadCSV(filename: string, headers: string[], rows: string[][]) {
  const csvContent = [
    headers.join(','),
    ...rows.map((row) =>
      row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(',')
    ),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
