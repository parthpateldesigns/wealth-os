// ============================================================
// WealthOS — Net Worth Trend Area Chart (Recharts)
// ============================================================
// Generates a simulated monthly trend from current portfolio data.
// In production, this would use historical snapshots from Supabase.

'use client';

import { usePortfolio } from '@/lib/store';
import { formatINR } from '@/lib/formatters';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

// Generate simulated monthly trend data
// (In a real app, you'd fetch historical net worth snapshots)
function generateTrendData(currentNetWorth: number) {
  const months = [
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    'Jan', 'Feb', 'Mar', 'Apr',
  ];

  // Simulate a growth trajectory with some volatility
  const points = [];
  const baseValue = currentNetWorth * 0.72; // Start at ~72% of current
  const growthPerMonth = (currentNetWorth - baseValue) / months.length;

  for (let i = 0; i < months.length; i++) {
    // Add slight randomness for realistic look
    const variance = (Math.random() - 0.4) * growthPerMonth * 0.5;
    const value = Math.round(baseValue + growthPerMonth * i + variance);
    points.push({
      month: months[i],
      netWorth: Math.max(0, value),
    });
  }

  // Ensure last point is actual current value
  points[points.length - 1].netWorth = currentNetWorth;

  return points;
}

// Custom tooltip for dark theme
function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload?.[0]) return null;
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
      <p style={{ color: 'var(--text-muted)', marginBottom: 4 }}>{label}</p>
      <p className="font-mono-num font-semibold" style={{ color: 'var(--text-primary)' }}>
        {formatINR(payload[0].value)}
      </p>
    </div>
  );
}

export default function NetWorthTrend() {
  const { assets, isLoading } = usePortfolio();

  if (isLoading) {
    return (
      <div className="glass-card p-6">
        <div className="shimmer h-[250px] rounded-xl" />
      </div>
    );
  }

  const totalCurrent = assets.reduce((s, a) => s + a.currentValue, 0);
  const data = generateTrendData(totalCurrent);

  return (
    <div className="glass-card p-6 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
      <h3
        className="text-sm font-semibold uppercase tracking-wider mb-4"
        style={{ color: 'var(--text-secondary)' }}
      >
        Net Worth Trend
      </h3>

      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="netWorthGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#34d399" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#34d399" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--border-color)"
            vertical={false}
          />
          <XAxis
            dataKey="month"
            stroke="var(--text-muted)"
            tick={{ fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            stroke="var(--text-muted)"
            tick={{ fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => formatINR(v, true)}
            width={70}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="netWorth"
            stroke="#34d399"
            strokeWidth={2}
            fill="url(#netWorthGradient)"
            animationDuration={1200}
            animationEasing="ease-out"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
