// ============================================================
// WealthOS — Core Type Definitions
// ============================================================

/** Supported asset types */
export type AssetType =
  | 'mutual_fund'
  | 'stock'
  | 'us_stock'
  | 'epf'
  | 'ppf'
  | 'crypto'
  | 'cash';

/** Sub-categories within Indian Stocks (stock type) */
export type StockCategory =
  | 'regular'
  | 'gold_etf'
  | 'silver_etf'
  | 'sgb'
  | 'reit';

/** Broker / Platform */
export type Platform =
  | 'zerodha'
  | 'angelone'
  | 'indmoney'
  | 'coinswitch'
  | 'manual';

/** Mutual fund categories for Indian markets */
export type FundCategory =
  | 'large_cap'
  | 'mid_cap'
  | 'small_cap'
  | 'flexi_cap'
  | 'international'
  | 'debt'
  | 'hybrid'
  | 'index'
  | 'elss'
  | 'other';

/** A single investment asset */
export interface Asset {
  id: string;
  type: AssetType;
  name: string;
  category?: FundCategory;        // for mutual_fund
  stockCategory?: StockCategory;  // for stock
  platform?: Platform;            // broker / platform
  ticker?: string;
  quantity?: number;
  avgPrice?: number;
  series?: string;                // for SGB (e.g. "SGB 2024-25 S2")
  investedAmount: number;
  currentValue: number;
  createdAt: string;
  updatedAt: string;
}

/** A SIP (Systematic Investment Plan) record */
export interface SIPRecord {
  id: string;
  fundName: string;
  category?: FundCategory;
  monthlyAmount: number;
  startDate: string; // ISO date string
  currentValue: number;
  isActive: boolean;
  createdAt: string;
}

/** Portfolio summary used for charts and AI analysis */
export interface PortfolioSummary {
  totalNetWorth: number;
  totalInvested: number;
  totalPnL: number;
  totalPnLPercent: number;
  allocation: AllocationItem[];
  monthlyTrend: MonthlyDataPoint[];
}

/** A single slice in the allocation pie chart */
export interface AllocationItem {
  name: string;
  value: number;
  color: string;
}

/** A single monthly data point for the trend chart */
export interface MonthlyDataPoint {
  month: string;
  netWorth: number;
}

/** Severity levels for portfolio insights */
export type InsightSeverity = 'info' | 'warning' | 'danger' | 'success';

/** A single insight from the rules engine or AI */
export interface Insight {
  id: string;
  title: string;
  description: string;
  severity: InsightSeverity;
  category: string;
}

/** Input shape for adding a new asset */
export interface AssetFormData {
  type: AssetType;
  name: string;
  category?: FundCategory;
  stockCategory?: StockCategory;
  platform?: Platform;
  ticker?: string;
  quantity?: number;
  avgPrice?: number;
  series?: string;
  investedAmount: number;
  currentValue: number;
}

/** Input shape for adding a new SIP */
export interface SIPFormData {
  fundName: string;
  category?: FundCategory;
  monthlyAmount: number;
  startDate: string;
  currentValue: number;
}

/** Cash flow entry for XIRR calculation */
export interface CashFlow {
  amount: number;
  date: Date;
}

// ============================================================
// Labels & Display Mappings
// ============================================================

/** Category labels for display */
export const CATEGORY_LABELS: Record<FundCategory, string> = {
  large_cap: 'Large Cap',
  mid_cap: 'Mid Cap',
  small_cap: 'Small Cap',
  flexi_cap: 'Flexi Cap',
  international: 'International',
  debt: 'Debt',
  hybrid: 'Hybrid',
  index: 'Index',
  elss: 'ELSS',
  other: 'Other',
};

/** Asset type labels for display */
export const ASSET_TYPE_LABELS: Record<AssetType, string> = {
  mutual_fund: 'Mutual Fund',
  stock: 'Indian Stock',
  us_stock: 'US Stock',
  epf: 'EPF',
  ppf: 'PPF',
  crypto: 'Crypto',
  cash: 'Cash / Bank',
};

/** Stock sub-category labels */
export const STOCK_CATEGORY_LABELS: Record<StockCategory, string> = {
  regular: 'Stocks',
  gold_etf: 'Gold',
  silver_etf: 'Silver',
  sgb: 'SGB',
  reit: 'REIT',
};

/** Platform / broker labels */
export const PLATFORM_LABELS: Record<Platform, string> = {
  zerodha: 'Zerodha',
  angelone: 'AngelOne',
  indmoney: 'INDMoney',
  coinswitch: 'Coinswitch',
  manual: 'Manual',
};

/** Platform brand colors */
export const PLATFORM_COLORS: Record<Platform, string> = {
  zerodha: '#387ed1',
  angelone: '#f26522',
  indmoney: '#6c63ff',
  coinswitch: '#1652f0',
  manual: '#6b7280',
};

/** Asset type colors for the allocation chart */
export const ASSET_TYPE_COLORS: Record<string, string> = {
  // Main types
  mutual_fund: '#34d399',
  stock_regular: '#a78bfa',
  stock_gold_etf: '#fbbf24',
  stock_silver_etf: '#94a3b8',
  stock_sgb: '#f59e0b',
  stock_reit: '#f472b6',
  us_stock: '#60a5fa',
  epf: '#22d3ee',
  ppf: '#06b6d4',
  crypto: '#fb923c',
  cash: '#6ee7b7',
};

/** Icons/emojis for asset types */
export const ASSET_TYPE_ICONS: Record<AssetType, string> = {
  mutual_fund: '📊',
  stock: '📈',
  us_stock: '🇺🇸',
  epf: '🏛️',
  ppf: '🏛️',
  crypto: '₿',
  cash: '💵',
};

/** Icons for stock sub-categories */
export const STOCK_CATEGORY_ICONS: Record<StockCategory, string> = {
  regular: '🏷️',
  gold_etf: '🥇',
  silver_etf: '🥈',
  sgb: '🏅',
  reit: '🏢',
};

/**
 * Get the chart key for an asset (used in allocation chart)
 * Stock type splits by stockCategory
 */
export function getAssetChartKey(asset: Asset): string {
  if (asset.type === 'stock' && asset.stockCategory) {
    return `stock_${asset.stockCategory}`;
  }
  return asset.type;
}

/**
 * Get the chart label for a chart key
 */
export function getChartLabel(key: string): string {
  const labels: Record<string, string> = {
    mutual_fund: 'Mutual Fund',
    stock_regular: 'Stocks',
    stock_gold_etf: 'Gold',
    stock_silver_etf: 'Silver',
    stock_sgb: 'SGB',
    stock_reit: 'REIT',
    us_stock: 'US Stocks',
    epf: 'EPF',
    ppf: 'PPF',
    crypto: 'Crypto',
    cash: 'Cash',
  };
  return labels[key] || key;
}
