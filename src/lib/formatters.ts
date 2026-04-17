// ============================================================
// WealthOS — Formatting Utilities (Indian Number System)
// ============================================================

/**
 * Format a number as Indian Rupees (₹)
 * Uses the Indian numbering system: lakhs, crores
 * Example: 1,50,000 instead of 150,000
 */
export function formatINR(amount: number, compact = false): string {
  if (compact) {
    const abs = Math.abs(amount);
    if (abs >= 1_00_00_000) {
      return `₹${(amount / 1_00_00_000).toFixed(2)} Cr`;
    }
    if (abs >= 1_00_000) {
      return `₹${(amount / 1_00_000).toFixed(2)} L`;
    }
    if (abs >= 1_000) {
      return `₹${(amount / 1_000).toFixed(1)} K`;
    }
  }

  // Use en-IN locale for Indian comma formatting
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format a number as a percentage with sign
 * Example: +12.5%, -3.2%
 */
export function formatPercent(value: number): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

/**
 * Format a date string to locale display
 * Example: "Apr 2025"
 */
export function formatMonth(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', {
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Format a date string to full display
 * Example: "17 Apr 2025"
 */
export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Return a color class string for P&L values
 */
export function pnlColor(value: number): string {
  if (value > 0) return 'text-emerald-400';
  if (value < 0) return 'text-red-400';
  return 'text-zinc-400';
}
