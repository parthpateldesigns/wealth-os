// ============================================================
// WealthOS — Allocation Pie Chart (Recharts)
// ============================================================
// Splits stock type into sub-slices by stockCategory for
// a granular allocation view.

'use client';

import { usePortfolio } from '@/lib/store';
import { formatINR } from '@/lib/formatters';
import { getAssetChartKey, getChartLabel, ASSET_TYPE_COLORS } from '@/lib/types';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

// Custom tooltip styled for dark theme
function CustomTooltip({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number; payload: { percent: number } }> }) {
  if (!active || !payload?.[0]) return null;
  const data = payload[0];
  return (
    <div
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-sm)',
        padding: '10px 14px',
        fontSize: '0.8rem',
      }}
    >
      <p style={{ color: 'var(--text-secondary)', marginBottom: 4 }}>
        {data.name}
      </p>
      <p className="font-mono-num font-semibold" style={{ color: 'var(--text-primary)' }}>
        {formatINR(data.value)}
      </p>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>
        {(data.payload.percent * 100).toFixed(1)}% of portfolio
      </p>
    </div>
  );
}

export default function AllocationChart() {
  const { assets, isLoading } = usePortfolio();

  if (isLoading) {
    return (
      <div className="glass-card p-6">
        <div className="shimmer h-[250px] rounded-xl" />
      </div>
    );
  }

  // Group assets by chart key (stocks split by sub-category)
  const keyMap = new Map<string, number>();
  for (const asset of assets) {
    const key = getAssetChartKey(asset);
    keyMap.set(key, (keyMap.get(key) || 0) + asset.currentValue);
  }

  const data = Array.from(keyMap.entries())
    .map(([key, value]) => ({
      name: getChartLabel(key),
      value,
      color: ASSET_TYPE_COLORS[key] || '#6b7280',
    }))
    .sort((a, b) => b.value - a.value);

  const total = data.reduce((s, d) => s + d.value, 0);

  if (data.length === 0) {
    return (
      <div className="glass-card p-6 flex items-center justify-center h-[300px]">
        <p style={{ color: 'var(--text-muted)' }}>No assets to display</p>
      </div>
    );
  }

  return (
    <div className="glass-card p-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
      <h3
        className="text-sm font-semibold uppercase tracking-wider mb-4"
        style={{ color: 'var(--text-secondary)' }}
      >
        Asset Allocation
      </h3>

      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={95}
            paddingAngle={2}
            dataKey="value"
            animationBegin={200}
            animationDuration={800}
            animationEasing="ease-out"
          >
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry.color}
                stroke="transparent"
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            verticalAlign="bottom"
            height={48}
            wrapperStyle={{ fontSize: '0.7rem' }}
            formatter={(value: string) => (
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.7rem' }}>
                {value}
              </span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>

      {/* Center label for donut chart */}
      <div
        className="text-center -mt-[185px] mb-[130px] pointer-events-none"
        style={{ position: 'relative', zIndex: 1 }}
      >
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          Total
        </p>
        <p className="font-mono-num font-bold text-lg gradient-text">
          {formatINR(total, true)}
        </p>
      </div>
    </div>
  );
}
