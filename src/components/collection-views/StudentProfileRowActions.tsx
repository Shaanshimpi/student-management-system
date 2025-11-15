'use client'

import Link from 'next/link'
import React from 'react'

type StudentProfileRowActionsProps = {
  id: string | number
}

export const StudentProfileRowActions: React.FC<StudentProfileRowActionsProps> = ({ id }) => {
  return (
    <Link
      href={`/admin/views/students/${id}`}
      style={{
        padding: '0.35rem 0.75rem',
        background: 'var(--theme-elevation-100)',
        border: '1px solid var(--theme-border-color)',
        borderRadius: 'var(--style-radius-s)',
        color: 'var(--theme-text-500)',
        textDecoration: 'none',
        fontWeight: 600,
        fontSize: '0.85rem',
        display: 'inline-block',
      }}
      title="Open Student 360 View"
    >
      360 View
    </Link>
  )
}


