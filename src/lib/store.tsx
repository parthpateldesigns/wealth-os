// ============================================================
// WealthOS — Portfolio Data Store (React Context)
// ============================================================
// Provides a centralized state for assets and SIPs.
// Uses localStorage for demo mode (no Supabase required).
// Sample data is loaded on first visit for a realistic demo.

'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Asset, SIPRecord, AssetFormData, SIPFormData } from './types';

// ---- Sample Data for Demo ----
// Matches the user's real portfolio shape:
// 8 MFs, stocks on Zerodha (incl gold/silver/SGB/REIT) + AngelOne,
// US stocks on INDMoney, EPF, PPF, crypto on Coinswitch, cash

const SAMPLE_ASSETS: Asset[] = [
  // ── Mutual Funds ──
  {
    id: 'demo-mf-1',
    type: 'mutual_fund',
    name: 'Parag Parikh Flexi Cap Fund',
    category: 'flexi_cap',
    investedAmount: 300000,
    currentValue: 410000,
    createdAt: '2024-01-15',
    updatedAt: '2025-04-01',
  },
  {
    id: 'demo-mf-2',
    type: 'mutual_fund',
    name: 'HDFC Mid-Cap Opportunities',
    category: 'mid_cap',
    investedAmount: 200000,
    currentValue: 255000,
    createdAt: '2024-03-01',
    updatedAt: '2025-04-01',
  },
  {
    id: 'demo-mf-3',
    type: 'mutual_fund',
    name: 'Axis Small Cap Fund',
    category: 'small_cap',
    investedAmount: 150000,
    currentValue: 195000,
    createdAt: '2024-06-01',
    updatedAt: '2025-04-01',
  },
  {
    id: 'demo-mf-4',
    type: 'mutual_fund',
    name: 'UTI Nifty 50 Index Fund',
    category: 'index',
    investedAmount: 250000,
    currentValue: 305000,
    createdAt: '2023-09-01',
    updatedAt: '2025-04-01',
  },
  {
    id: 'demo-mf-5',
    type: 'mutual_fund',
    name: 'Mirae Asset Large Cap Fund',
    category: 'large_cap',
    investedAmount: 180000,
    currentValue: 215000,
    createdAt: '2024-02-01',
    updatedAt: '2025-04-01',
  },
  {
    id: 'demo-mf-6',
    type: 'mutual_fund',
    name: 'Motilal Oswal Nasdaq 100 FOF',
    category: 'international',
    investedAmount: 120000,
    currentValue: 148000,
    createdAt: '2024-04-01',
    updatedAt: '2025-04-01',
  },
  {
    id: 'demo-mf-7',
    type: 'mutual_fund',
    name: 'Quant ELSS Tax Saver',
    category: 'elss',
    investedAmount: 150000,
    currentValue: 185000,
    createdAt: '2023-12-01',
    updatedAt: '2025-04-01',
  },
  {
    id: 'demo-mf-8',
    type: 'mutual_fund',
    name: 'ICICI Prudential Balanced Advantage',
    category: 'hybrid',
    investedAmount: 100000,
    currentValue: 115000,
    createdAt: '2024-05-01',
    updatedAt: '2025-04-01',
  },

  // ── Indian Stocks — Zerodha ──
  {
    id: 'demo-zd-1',
    type: 'stock',
    name: 'Reliance Industries',
    ticker: 'RELIANCE',
    stockCategory: 'regular',
    platform: 'zerodha',
    quantity: 50,
    avgPrice: 2400,
    investedAmount: 120000,
    currentValue: 145000,
    createdAt: '2024-02-15',
    updatedAt: '2025-04-01',
  },
  {
    id: 'demo-zd-2',
    type: 'stock',
    name: 'HDFC Bank',
    ticker: 'HDFCBANK',
    stockCategory: 'regular',
    platform: 'zerodha',
    quantity: 40,
    avgPrice: 1600,
    investedAmount: 64000,
    currentValue: 72000,
    createdAt: '2024-05-20',
    updatedAt: '2025-04-01',
  },
  {
    id: 'demo-zd-3',
    type: 'stock',
    name: 'GOLDBEES',
    ticker: 'GOLDBEES',
    stockCategory: 'gold_etf',
    platform: 'zerodha',
    quantity: 100,
    avgPrice: 52,
    investedAmount: 5200,
    currentValue: 6100,
    createdAt: '2024-06-01',
    updatedAt: '2025-04-01',
  },
  {
    id: 'demo-zd-4',
    type: 'stock',
    name: 'SILVERBEES',
    ticker: 'SILVERBEES',
    stockCategory: 'silver_etf',
    platform: 'zerodha',
    quantity: 150,
    avgPrice: 72,
    investedAmount: 10800,
    currentValue: 12500,
    createdAt: '2024-07-01',
    updatedAt: '2025-04-01',
  },
  {
    id: 'demo-zd-5',
    type: 'stock',
    name: 'Sovereign Gold Bond 2024-25 S2',
    stockCategory: 'sgb',
    platform: 'zerodha',
    series: 'SGB 2024-25 S2',
    quantity: 2,
    avgPrice: 6200,
    investedAmount: 12400,
    currentValue: 13800,
    createdAt: '2024-08-01',
    updatedAt: '2025-04-01',
  },
  {
    id: 'demo-zd-6',
    type: 'stock',
    name: 'Embassy Office Parks REIT',
    ticker: 'EMBASSY',
    stockCategory: 'reit',
    platform: 'zerodha',
    quantity: 30,
    avgPrice: 340,
    investedAmount: 10200,
    currentValue: 11400,
    createdAt: '2024-04-01',
    updatedAt: '2025-04-01',
  },

  // ── Indian Stocks — AngelOne ──
  {
    id: 'demo-ao-1',
    type: 'stock',
    name: 'Infosys',
    ticker: 'INFY',
    stockCategory: 'regular',
    platform: 'angelone',
    quantity: 80,
    avgPrice: 1500,
    investedAmount: 120000,
    currentValue: 132000,
    createdAt: '2024-04-10',
    updatedAt: '2025-04-01',
  },
  {
    id: 'demo-ao-2',
    type: 'stock',
    name: 'TCS',
    ticker: 'TCS',
    stockCategory: 'regular',
    platform: 'angelone',
    quantity: 25,
    avgPrice: 3800,
    investedAmount: 95000,
    currentValue: 105000,
    createdAt: '2024-03-15',
    updatedAt: '2025-04-01',
  },

  // ── US Stocks — INDMoney ──
  {
    id: 'demo-us-1',
    type: 'us_stock',
    name: 'Apple Inc',
    ticker: 'AAPL',
    platform: 'indmoney',
    quantity: 2.5,
    avgPrice: 15000,
    investedAmount: 37500,
    currentValue: 42000,
    createdAt: '2024-06-15',
    updatedAt: '2025-04-01',
  },
  {
    id: 'demo-us-2',
    type: 'us_stock',
    name: 'Tesla Inc',
    ticker: 'TSLA',
    platform: 'indmoney',
    quantity: 1.2,
    avgPrice: 22000,
    investedAmount: 26400,
    currentValue: 28500,
    createdAt: '2024-08-01',
    updatedAt: '2025-04-01',
  },

  // ── EPF ──
  {
    id: 'demo-epf',
    type: 'epf',
    name: 'Employee Provident Fund',
    platform: 'manual',
    investedAmount: 450000,
    currentValue: 520000,
    createdAt: '2022-01-01',
    updatedAt: '2025-04-01',
  },

  // ── PPF ──
  {
    id: 'demo-ppf',
    type: 'ppf',
    name: 'Public Provident Fund',
    platform: 'manual',
    investedAmount: 300000,
    currentValue: 345000,
    createdAt: '2021-04-01',
    updatedAt: '2025-04-01',
  },

  // ── Crypto — Coinswitch ──
  {
    id: 'demo-crypto-1',
    type: 'crypto',
    name: 'Bitcoin',
    ticker: 'BTC',
    platform: 'coinswitch',
    quantity: 0.015,
    avgPrice: 5000000,
    investedAmount: 75000,
    currentValue: 110000,
    createdAt: '2024-03-01',
    updatedAt: '2025-04-01',
  },

  // ── Cash ──
  {
    id: 'demo-cash',
    type: 'cash',
    name: 'Savings Account',
    platform: 'manual',
    investedAmount: 250000,
    currentValue: 250000,
    createdAt: '2024-01-01',
    updatedAt: '2025-04-01',
  },
];

const SAMPLE_SIPS: SIPRecord[] = [
  {
    id: 'sip-1',
    fundName: 'Parag Parikh Flexi Cap Fund',
    category: 'flexi_cap',
    monthlyAmount: 15000,
    startDate: '2024-01-15',
    currentValue: 410000,
    isActive: true,
    createdAt: '2024-01-15',
  },
  {
    id: 'sip-2',
    fundName: 'HDFC Mid-Cap Opportunities',
    category: 'mid_cap',
    monthlyAmount: 10000,
    startDate: '2024-03-01',
    currentValue: 255000,
    isActive: true,
    createdAt: '2024-03-01',
  },
  {
    id: 'sip-3',
    fundName: 'Axis Small Cap Fund',
    category: 'small_cap',
    monthlyAmount: 7500,
    startDate: '2024-06-01',
    currentValue: 195000,
    isActive: true,
    createdAt: '2024-06-01',
  },
  {
    id: 'sip-4',
    fundName: 'UTI Nifty 50 Index Fund',
    category: 'index',
    monthlyAmount: 12000,
    startDate: '2023-09-01',
    currentValue: 305000,
    isActive: true,
    createdAt: '2023-09-01',
  },
  {
    id: 'sip-5',
    fundName: 'Mirae Asset Large Cap Fund',
    category: 'large_cap',
    monthlyAmount: 10000,
    startDate: '2024-02-01',
    currentValue: 215000,
    isActive: true,
    createdAt: '2024-02-01',
  },
  {
    id: 'sip-6',
    fundName: 'Quant ELSS Tax Saver',
    category: 'elss',
    monthlyAmount: 12500,
    startDate: '2023-12-01',
    currentValue: 185000,
    isActive: true,
    createdAt: '2023-12-01',
  },
];

// ---- Context ----
interface PortfolioContextType {
  assets: Asset[];
  sips: SIPRecord[];
  addAsset: (data: AssetFormData) => void;
  addAssets: (data: AssetFormData[]) => void;
  updateAsset: (id: string, data: Partial<Asset>) => void;
  deleteAsset: (id: string) => void;
  addSIP: (data: SIPFormData) => void;
  updateSIP: (id: string, data: Partial<SIPRecord>) => void;
  deleteSIP: (id: string) => void;
  isLoading: boolean;
}

const PortfolioContext = createContext<PortfolioContextType | undefined>(undefined);

const STORAGE_KEY_ASSETS = 'wealthos_assets';
const STORAGE_KEY_SIPS = 'wealthos_sips';
const STORAGE_KEY_INIT = 'wealthos_init_v2'; // bumped from v1 to force re-seed

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [sips, setSips] = useState<SIPRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const initialized = localStorage.getItem(STORAGE_KEY_INIT);

      if (!initialized) {
        // First visit — load sample data
        setAssets(SAMPLE_ASSETS);
        setSips(SAMPLE_SIPS);
        localStorage.setItem(STORAGE_KEY_ASSETS, JSON.stringify(SAMPLE_ASSETS));
        localStorage.setItem(STORAGE_KEY_SIPS, JSON.stringify(SAMPLE_SIPS));
        localStorage.setItem(STORAGE_KEY_INIT, 'true');
      } else {
        const savedAssets = localStorage.getItem(STORAGE_KEY_ASSETS);
        const savedSips = localStorage.getItem(STORAGE_KEY_SIPS);
        if (savedAssets) setAssets(JSON.parse(savedAssets));
        if (savedSips) setSips(JSON.parse(savedSips));
      }
    } catch {
      // Fallback to sample data if localStorage unavailable
      setAssets(SAMPLE_ASSETS);
      setSips(SAMPLE_SIPS);
    }
    setIsLoading(false);
  }, []);

  // Persist assets to localStorage
  const persistAssets = useCallback((newAssets: Asset[]) => {
    setAssets(newAssets);
    try {
      localStorage.setItem(STORAGE_KEY_ASSETS, JSON.stringify(newAssets));
    } catch { /* ignore storage errors */ }
  }, []);

  // Persist SIPs to localStorage
  const persistSips = useCallback((newSips: SIPRecord[]) => {
    setSips(newSips);
    try {
      localStorage.setItem(STORAGE_KEY_SIPS, JSON.stringify(newSips));
    } catch { /* ignore storage errors */ }
  }, []);

  const addAsset = useCallback(
    (data: AssetFormData) => {
      const newAsset: Asset = {
        ...data,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      persistAssets([...assets, newAsset]);
    },
    [assets, persistAssets]
  );

  const addAssets = useCallback(
    (dataList: AssetFormData[]) => {
      const newAssets: Asset[] = dataList.map((data) => ({
        ...data,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }));
      persistAssets([...assets, ...newAssets]);
    },
    [assets, persistAssets]
  );

  const updateAsset = useCallback(
    (id: string, data: Partial<Asset>) => {
      persistAssets(
        assets.map((a) =>
          a.id === id ? { ...a, ...data, updatedAt: new Date().toISOString() } : a
        )
      );
    },
    [assets, persistAssets]
  );

  const deleteAsset = useCallback(
    (id: string) => {
      persistAssets(assets.filter((a) => a.id !== id));
    },
    [assets, persistAssets]
  );

  const addSIP = useCallback(
    (data: SIPFormData) => {
      const newSIP: SIPRecord = {
        ...data,
        id: generateId(),
        isActive: true,
        createdAt: new Date().toISOString(),
      };
      persistSips([...sips, newSIP]);
    },
    [sips, persistSips]
  );

  const updateSIP = useCallback(
    (id: string, data: Partial<SIPRecord>) => {
      persistSips(sips.map((s) => (s.id === id ? { ...s, ...data } : s)));
    },
    [sips, persistSips]
  );

  const deleteSIP = useCallback(
    (id: string) => {
      persistSips(sips.filter((s) => s.id !== id));
    },
    [sips, persistSips]
  );

  return (
    <PortfolioContext.Provider
      value={{
        assets,
        sips,
        addAsset,
        addAssets,
        updateAsset,
        deleteAsset,
        addSIP,
        updateSIP,
        deleteSIP,
        isLoading,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

/**
 * Hook to access portfolio data and actions
 */
export function usePortfolio() {
  const context = useContext(PortfolioContext);
  if (!context) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return context;
}
