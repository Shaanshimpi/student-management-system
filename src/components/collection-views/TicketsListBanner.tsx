'use client'

import Link from 'next/link'

import { Banner } from '@payloadcms/ui'

export const TicketsListBanner = () => (
  <Banner type="info">
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
      <span>Manage support tickets with SLA tracking, view conversations, and merge related tickets in the support desk.</span>
      <Link
        href="/admin/views/tickets"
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
        Open Support Desk →
      </Link>
    </div>
  </Banner>
)


