// ============================================================
// WealthOS — Smart Input (Screenshot + NL Chat)
// ============================================================
// Modal with two tabs:
// 📸 Screenshot — Upload broker screenshot → GPT-4o extracts
// 💬 Chat — Type natural language → GPT-4o parses

'use client';

import { useState, useRef, useCallback } from 'react';
import { usePortfolio } from '@/lib/store';
import {
  AssetFormData,
  ASSET_TYPE_LABELS,
  STOCK_CATEGORY_LABELS,
  PLATFORM_LABELS,
  StockCategory,
  Platform,
  AssetType,
  FundCategory,
  CATEGORY_LABELS,
} from '@/lib/types';
import { formatINR } from '@/lib/formatters';

interface ParsedAsset {
  type: AssetType;
  name: string;
  ticker?: string;
  stockCategory?: StockCategory;
  platform?: Platform;
  category?: FundCategory;
  series?: string;
  quantity?: number;
  avgPrice?: number;
  investedAmount: number;
  currentValue: number;
  selected: boolean; // for checkbox in preview
}

interface SmartInputProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SmartInput({ isOpen, onClose }: SmartInputProps) {
  const { addAssets } = usePortfolio();
  const [tab, setTab] = useState<'screenshot' | 'chat'>('screenshot');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsedAssets, setParsedAssets] = useState<ParsedAsset[]>([]);
  const [chatText, setChatText] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const resetState = useCallback(() => {
    setError(null);
    setParsedAssets([]);
    setImagePreview(null);
    setSuccessMessage(null);
  }, []);

  // Handle file drop / selection
  const handleFile = useCallback(async (file: File) => {
    resetState();
    setIsLoading(true);

    // Show preview
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target?.result as string);
    reader.readAsDataURL(file);

    // Convert to base64
    const buffer = await file.arrayBuffer();
    const base64 = btoa(
      new Uint8Array(buffer).reduce((s, b) => s + String.fromCharCode(b), '')
    );

    try {
      const res = await fetch('/api/parse-portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'screenshot', imageBase64: base64 }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to parse screenshot');
      }

      const data = await res.json();
      setParsedAssets(
        (data.assets || []).map((a: ParsedAsset) => ({ ...a, selected: true }))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  }, [resetState]);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('image/')) {
        handleFile(file);
      }
    },
    [handleFile]
  );

  // Handle NL chat submission
  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim()) return;

    resetState();
    setIsLoading(true);

    try {
      const res = await fetch('/api/parse-portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'text', text: chatText }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to parse text');
      }

      const data = await res.json();
      setParsedAssets(
        (data.assets || []).map((a: ParsedAsset) => ({ ...a, selected: true }))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  // Toggle individual asset selection
  const toggleAsset = (index: number) => {
    setParsedAssets((prev) =>
      prev.map((a, i) => (i === index ? { ...a, selected: !a.selected } : a))
    );
  };

  // Add selected assets to portfolio
  const handleAddSelected = () => {
    const selected = parsedAssets.filter((a) => a.selected);
    if (selected.length === 0) return;

    const formDataList: AssetFormData[] = selected.map((a) => ({
      type: a.type,
      name: a.name,
      ticker: a.ticker,
      stockCategory: a.stockCategory,
      platform: a.platform,
      category: a.category,
      series: a.series,
      quantity: a.quantity,
      avgPrice: a.avgPrice,
      investedAmount: a.investedAmount,
      currentValue: a.currentValue,
    }));

    addAssets(formDataList);
    setSuccessMessage(`✅ Added ${selected.length} asset${selected.length > 1 ? 's' : ''} to portfolio!`);
    setParsedAssets([]);
    setChatText('');
    setImagePreview(null);
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  if (!isOpen) return null;

  return (
    <div className="smart-input-overlay" onClick={onClose}>
      <div
        className="smart-input-modal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
              ✨ Smart Import
            </h2>
            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
              Add assets via screenshot or natural language
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg transition-colors hover:bg-[var(--bg-card-hover)]"
            style={{ color: 'var(--text-muted)' }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-5 p-1 rounded-xl" style={{ background: 'var(--bg-primary)' }}>
          <button
            onClick={() => { setTab('screenshot'); resetState(); }}
            className="flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all"
            style={{
              background: tab === 'screenshot' ? 'var(--bg-card)' : 'transparent',
              color: tab === 'screenshot' ? 'var(--text-primary)' : 'var(--text-muted)',
              border: tab === 'screenshot' ? '1px solid var(--border-color)' : '1px solid transparent',
            }}
          >
            📸 Screenshot
          </button>
          <button
            onClick={() => { setTab('chat'); resetState(); }}
            className="flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all"
            style={{
              background: tab === 'chat' ? 'var(--bg-card)' : 'transparent',
              color: tab === 'chat' ? 'var(--text-primary)' : 'var(--text-muted)',
              border: tab === 'chat' ? '1px solid var(--border-color)' : '1px solid transparent',
            }}
          >
            💬 Chat
          </button>
        </div>

        {/* Screenshot Tab */}
        {tab === 'screenshot' && (
          <div>
            {!imagePreview && !isLoading && parsedAssets.length === 0 && (
              <div
                className="upload-zone"
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
                onClick={() => fileRef.current?.click()}
              >
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFile(file);
                  }}
                />
                <div className="text-center">
                  <div className="text-4xl mb-3">📸</div>
                  <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    Drop a screenshot or click to upload
                  </p>
                  <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
                    Supports Zerodha, AngelOne, INDMoney, Coinswitch, MF apps
                  </p>
                </div>
              </div>
            )}

            {imagePreview && (
              <div className="mb-4">
                <div className="rounded-xl overflow-hidden border" style={{ borderColor: 'var(--border-color)' }}>
                  <img
                    src={imagePreview}
                    alt="Uploaded screenshot"
                    className="w-full max-h-[200px] object-contain"
                    style={{ background: 'var(--bg-primary)' }}
                  />
                </div>
                <button
                  onClick={() => {
                    resetState();
                    if (fileRef.current) fileRef.current.value = '';
                  }}
                  className="text-xs mt-2"
                  style={{ color: 'var(--text-muted)' }}
                >
                  ✕ Remove image
                </button>
              </div>
            )}
          </div>
        )}

        {/* Chat Tab */}
        {tab === 'chat' && (
          <div>
            <form onSubmit={handleChatSubmit} className="mb-4">
              <textarea
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                placeholder="Try: 'I bought 5 stocks of ITC at ₹450 on Zerodha today'&#10;or: 'Added ₹10,000 to Axis Small Cap Fund, NAV 95.2, got 105.04 units'&#10;or: 'My EPF balance is ₹5,20,000, total contribution ₹4,50,000'"
                className="input-field"
                rows={4}
                style={{ resize: 'none', fontFamily: 'inherit' }}
              />
              <button
                type="submit"
                className="btn-primary w-full justify-center mt-3"
                disabled={!chatText.trim() || isLoading}
              >
                {isLoading ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-black/20 border-t-black animate-spin" />
                    Parsing...
                  </>
                ) : (
                  <>✨ Parse & Preview</>
                )}
              </button>
            </form>

            <div className="rounded-lg p-3" style={{ background: 'var(--bg-primary)' }}>
              <p className="text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                💡 Examples
              </p>
              <div className="flex flex-col gap-1.5">
                {[
                  'I bought 5 stocks of ITC at ₹450 on Zerodha',
                  'Added ₹15,000 SIP to Parag Parikh Flexi Cap',
                  'Bought 0.002 BTC at ₹72 lakh on Coinswitch',
                  'My EPF balance is ₹5.2 lakh, deposited ₹4.5 lakh total',
                  'Bought 2 units of Embassy REIT at ₹340 on Zerodha',
                ].map((example, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setChatText(example)}
                    className="text-left text-xs px-3 py-2 rounded-lg transition-colors"
                    style={{
                      color: 'var(--text-muted)',
                      background: 'transparent',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'var(--bg-card)';
                      e.currentTarget.style.color = 'var(--text-secondary)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = 'var(--text-muted)';
                    }}
                  >
                    &quot;{example}&quot;
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="py-6 text-center">
            <div className="flex items-center justify-center gap-3 mb-3">
              <div
                className="w-2 h-2 rounded-full animate-pulse"
                style={{ background: 'var(--accent-emerald)' }}
              />
              <span className="text-sm cursor-blink" style={{ color: 'var(--text-secondary)' }}>
                {tab === 'screenshot' ? 'Analyzing screenshot' : 'Parsing your entry'}
              </span>
            </div>
            <div className="space-y-2 max-w-xs mx-auto">
              <div className="shimmer h-3 rounded w-full" />
              <div className="shimmer h-3 rounded w-3/4" />
              <div className="shimmer h-3 rounded w-1/2" />
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="insight-card severity-danger mb-4">
            <p className="text-sm" style={{ color: 'var(--loss)' }}>{error}</p>
          </div>
        )}

        {/* Success */}
        {successMessage && (
          <div
            className="text-center text-sm py-3 rounded-lg mb-4"
            style={{ background: 'rgba(52, 211, 153, 0.1)', color: 'var(--accent-emerald)' }}
          >
            {successMessage}
          </div>
        )}

        {/* Preview: Parsed Assets */}
        {parsedAssets.length > 0 && (
          <div className="mt-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>
                Found {parsedAssets.length} asset{parsedAssets.length > 1 ? 's' : ''}
              </h4>
              <button
                onClick={() => {
                  const allSelected = parsedAssets.every((a) => a.selected);
                  setParsedAssets((prev) =>
                    prev.map((a) => ({ ...a, selected: !allSelected }))
                  );
                }}
                className="text-xs"
                style={{ color: 'var(--accent-emerald)' }}
              >
                {parsedAssets.every((a) => a.selected) ? 'Deselect All' : 'Select All'}
              </button>
            </div>

            <div className="parsed-assets-list">
              {parsedAssets.map((asset, i) => (
                <div
                  key={i}
                  className="parsed-asset-card"
                  style={{
                    opacity: asset.selected ? 1 : 0.5,
                    border: `1px solid ${asset.selected ? 'var(--accent-emerald)' : 'var(--border-color)'}`,
                  }}
                  onClick={() => toggleAsset(i)}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={asset.selected}
                      onChange={() => toggleAsset(i)}
                      className="mt-1 accent-emerald-400"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-sm">{asset.name}</span>
                        {asset.ticker && (
                          <span className="font-mono-num text-xs" style={{ color: 'var(--text-muted)' }}>
                            {asset.ticker}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span
                          className="category-tag"
                          style={{
                            background: 'rgba(52, 211, 153, 0.1)',
                            color: 'var(--accent-emerald)',
                          }}
                        >
                          {ASSET_TYPE_LABELS[asset.type] || asset.type}
                        </span>
                        {asset.stockCategory && (
                          <span
                            className="category-tag"
                            style={{
                              background: 'rgba(167, 139, 250, 0.1)',
                              color: 'var(--accent-violet)',
                            }}
                          >
                            {STOCK_CATEGORY_LABELS[asset.stockCategory] || asset.stockCategory}
                          </span>
                        )}
                        {asset.category && (
                          <span
                            className="category-tag"
                            style={{
                              background: 'rgba(167, 139, 250, 0.1)',
                              color: 'var(--accent-violet)',
                            }}
                          >
                            {CATEGORY_LABELS[asset.category] || asset.category}
                          </span>
                        )}
                        {asset.platform && (
                          <span
                            className="category-tag"
                            style={{
                              background: 'rgba(34, 211, 238, 0.1)',
                              color: 'var(--accent-cyan)',
                            }}
                          >
                            {PLATFORM_LABELS[asset.platform] || asset.platform}
                          </span>
                        )}
                      </div>
                      <div className="flex gap-4 mt-2">
                        <div>
                          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Invested</span>
                          <p className="font-mono-num text-xs font-medium">{formatINR(asset.investedAmount)}</p>
                        </div>
                        <div>
                          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Current</span>
                          <p className="font-mono-num text-xs font-medium">{formatINR(asset.currentValue)}</p>
                        </div>
                        {asset.quantity != null && (
                          <div>
                            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Qty</span>
                            <p className="font-mono-num text-xs font-medium">{asset.quantity}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={handleAddSelected}
              className="btn-primary w-full justify-center mt-4"
              disabled={!parsedAssets.some((a) => a.selected)}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Add {parsedAssets.filter((a) => a.selected).length} Selected to Portfolio
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
