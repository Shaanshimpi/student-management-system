'use client'

import Link from 'next/link'

import { Banner } from '@payloadcms/ui'

export const MentorProfilesListBanner = () => (
  <Banner type="info">
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
      <span>View mentor profiles with expertise, availability, and upcoming sessions in a card grid.</span>
      <Link
        href="/admin/views/mentors"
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
        Open Mentor Roster →
      </Link>
    </div>
  </Banner>
)


