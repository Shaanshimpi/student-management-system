'use client'

import Link from 'next/link'

import { Banner } from '@payloadcms/ui'

export const FeeInvoicesListBanner = () => (
  <Banner type="info">
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
      <span>View invoice aging analysis, outstanding balances, and payment timelines in the ledger view.</span>
      <Link
        href="/admin/views/invoices"
        style={{
          padding: '0.5rem 1rem',
          background: 'var(--theme-success-500)',
          color: '#fff',
          textDecoration: 'none',
          borderRadius: 'var(--style-radius-s)',
          fontWeight: 600,
          fontSize: '0.9rem',
        }}
      >
        Open Invoice Ledger →
      </Link>
    </div>
  </Banner>
)


