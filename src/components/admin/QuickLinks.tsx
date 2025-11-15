const collectionLinks = [
  { href: '/admin/collections/users', label: 'People Directory' },
  { href: '/admin/collections/roles', label: 'Roles' },
  { href: '/admin/collections/staff-profiles', label: 'Staff' },
  { href: '/admin/collections/mentor-profiles', label: 'Mentors' },
  { href: '/admin/collections/student-profiles', label: 'Students' },
  { href: '/admin/collections/guardian-profiles', label: 'Guardians' },
  { href: '/admin/collections/institutes', label: 'Institutes' },
  { href: '/admin/collections/branches', label: 'Branches' },
  { href: '/admin/collections/batches', label: 'Batches' },
  { href: '/admin/collections/tracks', label: 'Tracks' },
  { href: '/admin/collections/modules', label: 'Modules' },
  { href: '/admin/collections/class-groups', label: 'Class Groups' },
  { href: '/admin/collections/subjects', label: 'Subjects' },
  { href: '/admin/collections/class-sessions', label: 'Sessions' },
  { href: '/admin/collections/enrollments', label: 'Enrollments' },
  { href: '/admin/collections/attendance-records', label: 'Attendance' },
  { href: '/admin/collections/leave-requests', label: 'Leave Requests' },
  { href: '/admin/collections/fee-structures', label: 'Fee Structures' },
  { href: '/admin/collections/fee-invoices', label: 'Invoices' },
  { href: '/admin/collections/fee-payments', label: 'Payments' },
  { href: '/admin/collections/financial-aid', label: 'Financial Aid' },
  { href: '/admin/collections/announcements', label: 'Announcements' },
  { href: '/admin/collections/events', label: 'Events' },
  { href: '/admin/collections/notifications', label: 'Notifications' },
  { href: '/admin/collections/tickets', label: 'Support Tickets' },
  { href: '/admin/collections/metrics-snapshots', label: 'Metrics Snapshots' },
  { href: '/admin/collections/activity-logs', label: 'Audit Logs' },
  { href: '/admin/globals/report-templates', label: 'Report Templates' },
  { href: '/admin/collections/media', label: 'Media Library' },
  { href: '/admin/globals/branding', label: 'Branding Settings' },
  { href: '/admin/globals/portal-settings', label: 'Portal Settings' },
]

export const QuickLinks = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', marginTop: '1rem' }}>
    <span
      style={{
        fontSize: '0.7rem',
        fontWeight: 600,
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        marginTop: '0.75rem',
        color: 'var(--theme-text-300)',
      }}
    >
      Collections
    </span>
    {collectionLinks.map((link) => (
      <a
        key={link.href}
        href={link.href}
        style={{
          fontSize: '0.9rem',
          padding: '0.35rem 0',
          color: '#0E5CAD',
          textDecoration: 'none',
        }}
      >
        {link.label}
      </a>
    ))}
  </div>
)
