'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const customViews = [
  { href: '/admin/views/students', label: 'Student 360 Hub', description: 'Comprehensive student overview' },
  { href: '/admin/views/sessions', label: 'Session Calendar', description: 'View and manage class sessions' },
  { href: '/admin/views/class-groups', label: 'Class Group Board', description: 'Kanban board for class groups' },
  { href: '/admin/views/enrollments', label: 'Enrollment Pipeline', description: 'Track enrollment status' },
  { href: '/admin/views/attendance', label: 'Attendance Heatmap', description: 'Visualize attendance patterns' },
  { href: '/admin/views/leave-requests', label: 'Leave Request Workflow', description: 'Manage leave requests with SLA tracking' },
  { href: '/admin/views/mentors', label: 'Mentor Roster', description: 'View mentor profiles and availability' },
  { href: '/admin/views/invoices', label: 'Invoice Ledger', description: 'Aging analysis and payment tracking' },
  { href: '/admin/views/fee-structures', label: 'Fee Plan Composer', description: 'Create and edit fee structures with preview' },
  { href: '/admin/views/finance', label: 'Finance Snapshot', description: 'Aggregated financial metrics and reporting' },
  { href: '/admin/views/announcements', label: 'Announcement Studio', description: 'Preview announcements across channels' },
  { href: '/admin/views/events', label: 'Event Planner', description: 'Calendar/list view with RSVP tracking' },
  { href: '/admin/views/notifications', label: 'Notification Run Log', description: 'Channel delivery stats and error tracking' },
  { href: '/admin/views/tickets', label: 'Support Desk', description: 'Kanban board with SLA timers and conversations' },
  { href: '/admin/views/analytics', label: 'Metrics Explorer', description: 'Visualize metrics and audit activity logs' },
]

export const CustomViewsNav = () => {
  const pathname = usePathname()

  return (
    <div
      style={{
        marginTop: '1.5rem',
        marginBottom: '1rem',
      }}
    >
      <div
        style={{
          fontSize: '0.6875rem',
          fontWeight: 600,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--theme-text-400)',
          marginBottom: '0.5rem',
          paddingLeft: 'var(--base)',
        }}
      >
        Custom Views
      </div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.125rem',
        }}
      >
        {customViews.map((view) => {
          const isActive = pathname === view.href || pathname.startsWith(`${view.href}/`)
          return (
            <Link
              key={view.href}
              href={view.href}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '0.5rem var(--base)',
                fontSize: '0.875rem',
                color: isActive ? 'var(--theme-text)' : 'var(--theme-text-600)',
                textDecoration: 'none',
                background: isActive ? 'var(--theme-elevation-100)' : 'transparent',
                borderLeft: isActive ? '3px solid var(--theme-success-500)' : '3px solid transparent',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = 'var(--theme-elevation-50)'
                  e.currentTarget.style.color = 'var(--theme-text)'
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = 'transparent'
                  e.currentTarget.style.color = 'var(--theme-text-600)'
                }
              }}
            >
              <span style={{ fontWeight: isActive ? 600 : 400 }}>{view.label}</span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

