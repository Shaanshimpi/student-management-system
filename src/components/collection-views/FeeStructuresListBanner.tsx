'use client'

import Link from 'next/link'

import { Banner } from '@payloadcms/ui'

export const FeeStructuresListBanner = () => (
  <Banner type="info">
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
      <span>Create and edit fee structures with real-time preview in the composer view.</span>
      <Link
        href="/admin/views/fee-structures"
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
        Open Fee Plan Composer →
      </Link>
    </div>
  </Banner>
)


