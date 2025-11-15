'use client'

import Link from 'next/link'

import { Banner } from '@payloadcms/ui'

export const NotificationsListBanner = () => (
  <Banner type="info">
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
      <span>Track notification delivery across channels, view delivery stats, and inspect raw payloads in the run log.</span>
      <Link
        href="/admin/views/notifications"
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
        Open Notification Run Log →
      </Link>
    </div>
  </Banner>
)


