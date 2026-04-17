// ============================================================
// WealthOS — SIP Table with XIRR
// ============================================================
// Shows all SIPs grouped by category with calculated returns.

'use client';

import { useState } from 'react';
import { usePortfolio } from '@/lib/store';
import { formatINR, formatPercent, formatDate } from '@/lib/formatters';
import { CATEGORY_LABELS, FundCategory, SIPRecord } from '@/lib/types';
import { calculateXIRR, generateSIPCashFlows } from '@/lib/xirr';

/** Calculate total invested for a SIP based on monthly amount and start date */
function calcTotalInvested(sip: SIPRecord): number {
  const start = new Date(sip.startDate);
  const now = new Date();
  let months = (now.getFullYear() - start.getFullYear()) * 12 +
    (now.getMonth() - start.getMonth());
  if (months < 1) months = 1;
  return sip.monthlyAmount * months;
}

/** Calculate XIRR for a SIP */
function calcXIRR(sip: SIPRecord): number | null {
  const flows = generateSIPCashFlows(
    sip.startDate,
    sip.monthlyAmount,
    sip.currentValue
  );
  return calculateXIRR(flows);
}

// Category color map
const CAT_COLORS: Record<string, string> = {
  large_cap: '#34d399',
  mid_cap: '#fbbf24',
  small_cap: '#fb7185',
  flexi_cap: '#a78bfa',
  index: '#60a5fa',
  international: '#22d3ee',
  debt: '#94a3b8',
  hybrid: '#f472b6',
  other: '#6b7280',
};

export default function SIPTable() {
  const { sips, deleteSIP, isLoading } = usePortfolio();
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="glass-card p-6">
        <div className="shimmer h-64 rounded-xl" />
      </div>
    );
  }

  if (sips.length === 0) {
    return (
      <div className="glass-card p-6 flex items-center justify-center h-48">
        <div className="text-center">
          <p className="text-3xl mb-3">📈</p>
          <p style={{ color: 'var(--text-muted)' }}>
            No SIPs yet. Add your first SIP to start tracking.
          </p>
        </div>
      </div>
    );
  }

  // Group by category
  const grouped = sips.reduce((acc, sip) => {
    const cat = sip.category || 'other';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(sip);
    return acc;
  }, {} as Record<string, SIPRecord[]>);

  const handleDelete = (id: string) => {
    if (confirmDelete === id) {
      deleteSIP(id);
      setConfirmDelete(null);
    } else {
      setConfirmDelete(id);
      setTimeout(() => setConfirmDelete(null), 3000);
    }
  };

  // Calculate totals
  const totalMonthly = sips.reduce((s, sip) => s + sip.monthlyAmount, 0);
  const totalInvested = sips.reduce((s, sip) => s + calcTotalInvested(sip), 0);
  const totalCurrent = sips.reduce((s, sip) => s + sip.currentValue, 0);

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="glass-card p-4">
          <p className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Monthly SIP Total
          </p>
          <p className="text-xl font-mono-num font-bold mt-1 gradient-text">
            {formatINR(totalMonthly)}
          </p>
        </div>
        <div className="glass-card p-4">
          <p className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Total Invested
          </p>
          <p className="text-xl font-mono-num font-bold mt-1">
            {formatINR(totalInvested)}
          </p>
        </div>
        <div className="glass-card p-4">
          <p className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Current Value
          </p>
          <p className={`text-xl font-mono-num font-bold mt-1 ${totalCurrent >= totalInvested ? 'text-emerald-400' : 'text-red-400'}`}>
            {formatINR(totalCurrent)}
          </p>
        </div>
      </div>

      {/* SIP Table grouped by category */}
      {Object.entries(grouped).map(([cat, catSips]) => (
        <div key={cat} className="glass-card overflow-hidden">
          {/* Category Header */}
          <div
            className="px-6 py-3 flex items-center gap-3"
            style={{ borderBottom: '1px solid var(--border-color)' }}
          >
            <div
              className="w-2.5 h-2.5 rounded-full"
              style={{ background: CAT_COLORS[cat] || '#6b7280' }}
            />
            <h4 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              {CATEGORY_LABELS[cat as FundCategory] || cat}
            </h4>
            <span
              className="text-xs px-2 py-0.5 rounded-full"
              style={{ background: 'var(--bg-primary)', color: 'var(--text-muted)' }}
            >
              {catSips.length} SIP{catSips.length > 1 ? 's' : ''}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Fund Name</th>
                  <th className="text-right">Monthly</th>
                  <th className="text-right">Start Date</th>
                  <th className="text-right">Total Invested</th>
                  <th className="text-right">Current Value</th>
                  <th className="text-right">XIRR</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {catSips.map((sip) => {
                  const invested = calcTotalInvested(sip);
                  const pnl = sip.currentValue - invested;
                  const xirr = calcXIRR(sip);

                  return (
                    <tr key={sip.id}>
                      <td>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm">{sip.fundName}</span>
                          {sip.isActive && (
                            <span
                              className="w-1.5 h-1.5 rounded-full"
                              style={{ background: 'var(--accent-emerald)' }}
                              title="Active"
                            />
                          )}
                        </div>
                      </td>
                      <td className="text-right font-mono-num text-sm">
                        {formatINR(sip.monthlyAmount)}
                      </td>
                      <td className="text-right text-sm" style={{ color: 'var(--text-secondary)' }}>
                        {formatDate(sip.startDate)}
                      </td>
                      <td className="text-right font-mono-num text-sm">
                        {formatINR(invested)}
                      </td>
                      <td className={`text-right font-mono-num text-sm font-medium ${pnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {formatINR(sip.currentValue)}
                      </td>
                      <td className="text-right">
                        {xirr !== null ? (
                          <span className={xirr >= 0 ? 'badge-profit' : 'badge-loss'}>
                            {formatPercent(xirr * 100)}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                            N/A
                          </span>
                        )}
                      </td>
                      <td className="text-right">
                        <button
                          onClick={() => handleDelete(sip.id)}
                          className="btn-danger"
                        >
                          {confirmDelete === sip.id ? 'Confirm?' : 'Delete'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
