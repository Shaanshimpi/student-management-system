'use client'

import Link from 'next/link'
import React from 'react'

export const StudentProfilesListBanner: React.FC = () => {
  return (
    <div
      style={{
        background: 'var(--theme-elevation-50)',
        border: '1px solid var(--theme-border-color)',
        borderRadius: 'var(--style-radius-m)',
        padding: '1rem',
        marginBottom: '1.5rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '1rem',
      }}
    >
      <div>
        <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--theme-text-500)', marginBottom: '0.25rem' }}>
          Enhanced Student View Available
        </div>
        <div style={{ fontSize: '0.85rem', color: 'var(--theme-text-400)' }}>
          Access the Student 360 Hub for a comprehensive view with attendance, finance, and cohort insights.
        </div>
      </div>
      <Link
        href="/admin/views/students"
        style={{
          padding: '0.5rem 1rem',
          background: 'var(--theme-elevation-100)',
          border: '1px solid var(--theme-border-color)',
          borderRadius: 'var(--style-radius-s)',
          color: 'var(--theme-text-500)',
          textDecoration: 'none',
          fontWeight: 600,
          fontSize: '0.9rem',
          whiteSpace: 'nowrap',
        }}
      >
        Open Student 360 Hub
      </Link>
    </div>
  )
}


