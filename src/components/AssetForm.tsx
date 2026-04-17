// ============================================================
// WealthOS — Add Asset Form (Enhanced)
// ============================================================
// Dynamic form supporting all 7 asset types with platform
// and stock sub-category selection.

'use client';

import { useState } from 'react';
import { usePortfolio } from '@/lib/store';
import {
  AssetType,
  FundCategory,
  StockCategory,
  Platform,
  AssetFormData,
  ASSET_TYPE_LABELS,
  ASSET_TYPE_ICONS,
} from '@/lib/types';
import SmartInput from './SmartInput';

const CATEGORY_OPTIONS: { value: FundCategory; label: string }[] = [
  { value: 'large_cap', label: 'Large Cap' },
  { value: 'mid_cap', label: 'Mid Cap' },
  { value: 'small_cap', label: 'Small Cap' },
  { value: 'flexi_cap', label: 'Flexi Cap' },
  { value: 'index', label: 'Index Fund' },
  { value: 'international', label: 'International' },
  { value: 'elss', label: 'ELSS (Tax Saver)' },
  { value: 'debt', label: 'Debt' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'other', label: 'Other' },
];

const STOCK_CATEGORY_OPTIONS: { value: StockCategory; label: string }[] = [
  { value: 'regular', label: '📈 Stock' },
  { value: 'gold_etf', label: '🥇 Gold ETF' },
  { value: 'silver_etf', label: '🥈 Silver ETF' },
  { value: 'sgb', label: '🏅 SGB' },
  { value: 'reit', label: '🏢 REIT' },
];

const STOCK_PLATFORM_OPTIONS: { value: Platform; label: string }[] = [
  { value: 'zerodha', label: 'Zerodha' },
  { value: 'angelone', label: 'AngelOne' },
];

// Grouped type buttons layout
const TYPE_GROUPS = [
  { label: 'Equity', types: ['mutual_fund', 'stock', 'us_stock'] as AssetType[] },
  { label: 'Fixed Income', types: ['epf', 'ppf'] as AssetType[] },
  { label: 'Others', types: ['crypto', 'cash'] as AssetType[] },
];

export default function AssetForm() {
  const { addAsset } = usePortfolio();
  const [type, setType] = useState<AssetType>('mutual_fund');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<FundCategory>('large_cap');
  const [stockCategory, setStockCategory] = useState<StockCategory>('regular');
  const [platform, setPlatform] = useState<Platform>('zerodha');
  const [ticker, setTicker] = useState('');
  const [quantity, setQuantity] = useState('');
  const [avgPrice, setAvgPrice] = useState('');
  const [series, setSeries] = useState('');
  const [investedAmount, setInvestedAmount] = useState('');
  const [currentValue, setCurrentValue] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [showSmartInput, setShowSmartInput] = useState(false);

  const resetForm = () => {
    setName('');
    setTicker('');
    setQuantity('');
    setAvgPrice('');
    setSeries('');
    setInvestedAmount('');
    setCurrentValue('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const data: AssetFormData = {
      type,
      name: name || getDefaultName(),
      investedAmount: 0,
      currentValue: 0,
    };

    switch (type) {
      case 'mutual_fund':
        data.category = category;
        data.investedAmount = parseFloat(investedAmount) || 0;
        data.currentValue = parseFloat(currentValue) || 0;
        break;

      case 'stock':
        data.stockCategory = stockCategory;
        data.platform = platform;
        data.ticker = ticker;
        data.quantity = parseFloat(quantity) || 0;
        data.avgPrice = parseFloat(avgPrice) || 0;
        data.investedAmount = data.quantity * data.avgPrice;
        data.currentValue = parseFloat(currentValue) || 0;
        if (stockCategory === 'sgb') data.series = series;
        break;

      case 'us_stock':
        data.platform = 'indmoney';
        data.ticker = ticker;
        data.quantity = parseFloat(quantity) || 0;
        data.avgPrice = parseFloat(avgPrice) || 0;
        data.investedAmount = data.quantity * data.avgPrice;
        data.currentValue = parseFloat(currentValue) || 0;
        break;

      case 'crypto':
        data.platform = 'coinswitch';
        data.ticker = 'BTC';
        data.quantity = parseFloat(quantity) || 0;
        data.avgPrice = parseFloat(avgPrice) || 0;
        data.investedAmount = data.quantity * data.avgPrice;
        data.currentValue = parseFloat(currentValue) || 0;
        break;

      case 'epf':
      case 'ppf':
        data.platform = 'manual';
        data.investedAmount = parseFloat(investedAmount) || 0;
        data.currentValue = parseFloat(currentValue) || 0;
        break;

      case 'cash':
      default: {
        data.platform = 'manual';
        const amount = parseFloat(investedAmount) || 0;
        data.investedAmount = amount;
        data.currentValue = amount;
        break;
      }
    }

    addAsset(data);
    resetForm();
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2000);
  };

  const getDefaultName = (): string => {
    switch (type) {
      case 'epf': return 'Employee Provident Fund';
      case 'ppf': return 'Public Provident Fund';
      case 'crypto': return 'Bitcoin';
      case 'cash': return 'Cash / Savings';
      default: return '';
    }
  };

  return (
    <>
      <div className="glass-card p-6">
        {/* Smart Import Button */}
        <button
          onClick={() => setShowSmartInput(true)}
          className="w-full mb-5 py-3 px-4 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2"
          style={{
            background: 'linear-gradient(135deg, rgba(52,211,153,0.1), rgba(34,211,238,0.1))',
            border: '1px dashed var(--accent-emerald)',
            color: 'var(--accent-emerald)',
          }}
        >
          ✨ Smart Import — Screenshot or Chat
        </button>

        <h3
          className="text-sm font-semibold uppercase tracking-wider mb-5"
          style={{ color: 'var(--text-secondary)' }}
        >
          Add Manually
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Asset Type Selector — Grouped */}
          <div>
            <label className="input-label">Asset Type</label>
            {TYPE_GROUPS.map((group) => (
              <div key={group.label} className="mb-2">
                <p className="text-xs mb-1.5" style={{ color: 'var(--text-muted)' }}>
                  {group.label}
                </p>
                <div className="flex gap-1.5 flex-wrap">
                  {group.types.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        setType(t);
                        resetForm();
                      }}
                      className="py-1.5 px-3 rounded-lg text-xs font-medium transition-all"
                      style={{
                        background:
                          type === t
                            ? 'linear-gradient(135deg, var(--gradient-start), var(--gradient-end))'
                            : 'var(--bg-primary)',
                        color: type === t ? '#000' : 'var(--text-secondary)',
                        border: `1px solid ${type === t ? 'transparent' : 'var(--border-color)'}`,
                      }}
                    >
                      {ASSET_TYPE_ICONS[t]} {ASSET_TYPE_LABELS[t]}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* ── Mutual Fund Fields ── */}
          {type === 'mutual_fund' && (
            <>
              <div>
                <label className="input-label">Fund Name</label>
                <input
                  className="input-field"
                  placeholder="e.g., Parag Parikh Flexi Cap Fund"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="input-label">Category</label>
                <select
                  className="select-field"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as FundCategory)}
                >
                  {CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="input-label">Invested (₹)</label>
                  <input
                    className="input-field font-mono-num"
                    type="number"
                    placeholder="300000"
                    value={investedAmount}
                    onChange={(e) => setInvestedAmount(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="input-label">Current Value (₹)</label>
                  <input
                    className="input-field font-mono-num"
                    type="number"
                    placeholder="410000"
                    value={currentValue}
                    onChange={(e) => setCurrentValue(e.target.value)}
                    required
                  />
                </div>
              </div>
            </>
          )}

          {/* ── Indian Stock Fields ── */}
          {type === 'stock' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="input-label">Platform</label>
                  <select
                    className="select-field"
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value as Platform)}
                  >
                    {STOCK_PLATFORM_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="input-label">Sub-Category</label>
                  <select
                    className="select-field"
                    value={stockCategory}
                    onChange={(e) => setStockCategory(e.target.value as StockCategory)}
                  >
                    {STOCK_CATEGORY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="input-label">{stockCategory === 'sgb' ? 'Bond Name' : 'Name'}</label>
                  <input
                    className="input-field"
                    placeholder={stockCategory === 'sgb' ? 'Sovereign Gold Bond' : 'Reliance Industries'}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="input-label">{stockCategory === 'sgb' ? 'Series' : 'Ticker'}</label>
                  <input
                    className="input-field"
                    placeholder={stockCategory === 'sgb' ? 'SGB 2024-25 S2' : 'RELIANCE'}
                    value={stockCategory === 'sgb' ? series : ticker}
                    onChange={(e) => {
                      if (stockCategory === 'sgb') setSeries(e.target.value);
                      else setTicker(e.target.value.toUpperCase());
                    }}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="input-label">Quantity</label>
                  <input
                    className="input-field font-mono-num"
                    type="number"
                    placeholder="50"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="input-label">Avg. Buy Price (₹)</label>
                  <input
                    className="input-field font-mono-num"
                    type="number"
                    placeholder="2400"
                    value={avgPrice}
                    onChange={(e) => setAvgPrice(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div>
                <label className="input-label">Current Value (₹)</label>
                <input
                  className="input-field font-mono-num"
                  type="number"
                  placeholder="145000"
                  value={currentValue}
                  onChange={(e) => setCurrentValue(e.target.value)}
                  required
                />
              </div>
            </>
          )}

          {/* ── US Stock Fields ── */}
          {type === 'us_stock' && (
            <>
              <div
                className="text-xs py-2 px-3 rounded-lg mb-1"
                style={{ background: 'rgba(108, 99, 255, 0.1)', color: '#6c63ff' }}
              >
                📍 Platform: INDMoney (auto-set) · Amounts in ₹
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="input-label">Company Name</label>
                  <input
                    className="input-field"
                    placeholder="Apple Inc"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="input-label">Ticker</label>
                  <input
                    className="input-field"
                    placeholder="AAPL"
                    value={ticker}
                    onChange={(e) => setTicker(e.target.value.toUpperCase())}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="input-label">Quantity (fractions ok)</label>
                  <input
                    className="input-field font-mono-num"
                    type="number"
                    step="0.001"
                    placeholder="2.5"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="input-label">Avg. Price (₹)</label>
                  <input
                    className="input-field font-mono-num"
                    type="number"
                    placeholder="15000"
                    value={avgPrice}
                    onChange={(e) => setAvgPrice(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div>
                <label className="input-label">Current Value (₹)</label>
                <input
                  className="input-field font-mono-num"
                  type="number"
                  placeholder="42000"
                  value={currentValue}
                  onChange={(e) => setCurrentValue(e.target.value)}
                  required
                />
              </div>
            </>
          )}

          {/* ── Crypto Fields ── */}
          {type === 'crypto' && (
            <>
              <div
                className="text-xs py-2 px-3 rounded-lg mb-1"
                style={{ background: 'rgba(251, 146, 60, 0.1)', color: '#fb923c' }}
              >
                ₿ Platform: Coinswitch · BTC only
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="input-label">BTC Quantity</label>
                  <input
                    className="input-field font-mono-num"
                    type="number"
                    step="0.000001"
                    placeholder="0.015"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="input-label">Avg. Price (₹)</label>
                  <input
                    className="input-field font-mono-num"
                    type="number"
                    placeholder="5000000"
                    value={avgPrice}
                    onChange={(e) => setAvgPrice(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div>
                <label className="input-label">Current Value (₹)</label>
                <input
                  className="input-field font-mono-num"
                  type="number"
                  placeholder="110000"
                  value={currentValue}
                  onChange={(e) => setCurrentValue(e.target.value)}
                  required
                />
              </div>
            </>
          )}

          {/* ── EPF / PPF Fields ── */}
          {(type === 'epf' || type === 'ppf') && (
            <>
              <div
                className="text-xs py-2 px-3 rounded-lg mb-1"
                style={{ background: 'rgba(34, 211, 238, 0.1)', color: 'var(--accent-cyan)' }}
              >
                🏛️ {type === 'epf' ? 'Employee Provident Fund' : 'Public Provident Fund'} — Manual entry
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="input-label">Total Deposited (₹)</label>
                  <input
                    className="input-field font-mono-num"
                    type="number"
                    placeholder="450000"
                    value={investedAmount}
                    onChange={(e) => setInvestedAmount(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="input-label">Current Balance (₹)</label>
                  <input
                    className="input-field font-mono-num"
                    type="number"
                    placeholder="520000"
                    value={currentValue}
                    onChange={(e) => setCurrentValue(e.target.value)}
                    required
                  />
                </div>
              </div>
            </>
          )}

          {/* ── Cash Fields ── */}
          {type === 'cash' && (
            <div>
              <label className="input-label">Amount (₹)</label>
              <input
                className="input-field font-mono-num"
                type="number"
                placeholder="250000"
                value={investedAmount}
                onChange={(e) => setInvestedAmount(e.target.value)}
                required
              />
            </div>
          )}

          {/* Submit */}
          <button type="submit" className="btn-primary w-full justify-center mt-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add Asset
          </button>

          {/* Success Feedback */}
          {showSuccess && (
            <div
              className="text-center text-sm py-2 rounded-lg"
              style={{
                background: 'rgba(52, 211, 153, 0.1)',
                color: 'var(--accent-emerald)',
              }}
            >
              ✅ Asset added successfully!
            </div>
          )}
        </form>
      </div>

      {/* Smart Input Modal */}
      <SmartInput isOpen={showSmartInput} onClose={() => setShowSmartInput(false)} />
    </>
  );
}
