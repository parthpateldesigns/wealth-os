// ============================================================
// WealthOS — Assets Page
// ============================================================
// Add and manage all portfolio assets.

'use client';

import AssetForm from '@/components/AssetForm';
import AssetTable from '@/components/AssetTable';
import ExportCSV from '@/components/ExportCSV';

export default function AssetsPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1
            className="text-2xl font-bold"
            style={{ letterSpacing: '-0.02em' }}
          >
            Assets
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            Add and manage your investments
          </p>
        </div>
        <ExportCSV />
      </div>

      {/* Form + Table Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6">
        <AssetForm />
        <AssetTable />
      </div>
    </div>
  );
}
