import type { CollectionConfig } from 'payload'

export const ActivityLogs: CollectionConfig = {
  slug: 'activity-logs',
  admin: {
    group: 'Analytics',
    useAsTitle: 'action',
    defaultColumns: ['action', 'module', 'actor', 'createdAt'],
  },
  access: {
    read: ({ req }) => Boolean(req.user),
  },
  timestamps: true,
  fields: [
    {
      name: 'action',
      type: 'text',
      required: true,
      admin: {
        width: '50%',
      },
    },
    {
      name: 'module',
      type: 'select',
      options: [
        { label: 'Enrollment', value: 'enrollment' },
        { label: 'Attendance', value: 'attendance' },
        { label: 'Finance', value: 'finance' },
        { label: 'Curriculum', value: 'curriculum' },
        { label: 'Engagement', value: 'engagement' },
        { label: 'System', value: 'system' },
      ],
      defaultValue: 'system',
      admin: {
        width: '50%',
      },
    },
    {
      name: 'actor',
      type: 'relationship',
      relationTo: 'users',
      admin: {
        width: '50%',
      },
    },
    {
      name: 'institute',
      type: 'relationship',
      relationTo: 'institutes' as any,
      admin: {
        width: '50%',
      },
    },
    {
      name: 'targetCollection',
      type: 'text',
      admin: {
        description: 'Collection affected (for reference).',
        width: '50%',
      },
    },
    {
      name: 'targetId',
      type: 'text',
      admin: {
        width: '50%',
      },
    },
    {
      name: 'details',
      type: 'json',
      admin: {
        width: '60%',
        description: 'Serialized change payload for audits.',
      },
    },
  ],
}

