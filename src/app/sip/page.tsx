// ============================================================
// WealthOS — SIP Tracker Page
// ============================================================
// Track SIPs with XIRR and category grouping.

'use client';

import SIPForm from '@/components/SIPForm';
import SIPTable from '@/components/SIPTable';
import ExportCSV from '@/components/ExportCSV';

export default function SIPPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1
            className="text-2xl font-bold"
            style={{ letterSpacing: '-0.02em' }}
          >
            SIP Tracker
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            Track SIP performance & returns
          </p>
        </div>
        <ExportCSV />
      </div>

      {/* Form + Table */}
      <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6 items-start">
        <SIPForm />
        <SIPTable />
      </div>
    </div>
  );
}
