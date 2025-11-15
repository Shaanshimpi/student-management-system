'use client'

import Link from 'next/link'

import { Banner } from '@payloadcms/ui'

export const AnnouncementsListBanner = () => (
  <Banner type="info">
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
      <span>Preview announcements across channels (email, push, in-app) and estimate audience reach in the studio view.</span>
      <Link
        href="/admin/views/announcements"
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
        Open Announcement Studio →
      </Link>
    </div>
  </Banner>
)


