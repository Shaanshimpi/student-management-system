'use client'

import Link from 'next/link'

import { Banner } from '@payloadcms/ui'

export const EventsListBanner = () => (
  <Banner type="info">
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
      <span>View events in calendar or list format with RSVP tracking in the planner view.</span>
      <Link
        href="/admin/views/events"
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
        Open Event Planner →
      </Link>
    </div>
  </Banner>
)


