// ============================================================
// WealthOS — SIP Form
// ============================================================

'use client';

import { useState } from 'react';
import { usePortfolio } from '@/lib/store';
import { FundCategory, SIPFormData } from '@/lib/types';

const CATEGORY_OPTIONS: { value: FundCategory; label: string }[] = [
  { value: 'large_cap', label: 'Large Cap' },
  { value: 'mid_cap', label: 'Mid Cap' },
  { value: 'small_cap', label: 'Small Cap' },
  { value: 'flexi_cap', label: 'Flexi Cap' },
  { value: 'index', label: 'Index Fund' },
  { value: 'international', label: 'International' },
  { value: 'debt', label: 'Debt' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'other', label: 'Other' },
];

export default function SIPForm() {
  const { addSIP } = usePortfolio();
  const [fundName, setFundName] = useState('');
  const [category, setCategory] = useState<FundCategory>('large_cap');
  const [monthlyAmount, setMonthlyAmount] = useState('');
  const [startDate, setStartDate] = useState('');
  const [currentValue, setCurrentValue] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const data: SIPFormData = {
      fundName,
      category,
      monthlyAmount: parseFloat(monthlyAmount) || 0,
      startDate,
      currentValue: parseFloat(currentValue) || 0,
    };

    addSIP(data);

    // Reset
    setFundName('');
    setMonthlyAmount('');
    setStartDate('');
    setCurrentValue('');

    // Flash
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2000);
  };

  return (
    <div className="glass-card p-6">
      <h3
        className="text-sm font-semibold uppercase tracking-wider mb-5"
        style={{ color: 'var(--text-secondary)' }}
      >
        Add New SIP
      </h3>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="input-label">Fund Name</label>
          <input
            className="input-field"
            placeholder="e.g., HDFC Mid-Cap Opportunities"
            value={fundName}
            onChange={(e) => setFundName(e.target.value)}
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="input-label">Category</label>
            <select
              className="select-field"
              value={category}
              onChange={(e) => setCategory(e.target.value as FundCategory)}
            >
              {CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="input-label">Monthly Amount (₹)</label>
            <input
              className="input-field font-mono-num"
              type="number"
              placeholder="10000"
              value={monthlyAmount}
              onChange={(e) => setMonthlyAmount(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="input-label">Start Date</label>
            <input
              className="input-field"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="input-label">Current Value (₹)</label>
            <input
              className="input-field font-mono-num"
              type="number"
              placeholder="255000"
              value={currentValue}
              onChange={(e) => setCurrentValue(e.target.value)}
              required
            />
          </div>
        </div>

        <button type="submit" className="btn-primary w-full justify-center mt-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add SIP
        </button>

        {showSuccess && (
          <div
            className="text-center text-sm py-2 rounded-lg"
            style={{
              background: 'rgba(52, 211, 153, 0.1)',
              color: 'var(--accent-emerald)',
            }}
          >
            ✅ SIP added successfully!
          </div>
        )}
      </form>
    </div>
  );
}
