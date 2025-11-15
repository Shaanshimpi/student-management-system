import type { CollectionConfig } from 'payload'

export const MetricsSnapshots: CollectionConfig = {
  slug: 'metrics-snapshots',
  admin: {
    group: 'Analytics',
    useAsTitle: 'type',
    defaultColumns: ['type', 'snapshotDate', 'institute'],
  },
  access: {
    read: ({ req }) => Boolean(req.user),
  },
  timestamps: true,
  fields: [
    {
      name: 'institute',
      type: 'relationship',
      relationTo: 'institutes' as any,
      admin: {
        width: '33%',
      },
    },
    {
      name: 'branch',
      type: 'relationship',
      relationTo: 'branches' as any,
      admin: {
        width: '33%',
      },
    },
    {
      name: 'classGroup',
      type: 'relationship',
      relationTo: 'class-groups',
      admin: {
        width: '34%',
      },
    },
    {
      name: 'type',
      type: 'select',
      required: true,
      options: [
        { label: 'Attendance', value: 'attendance' },
        { label: 'Finance', value: 'finance' },
        { label: 'Academic', value: 'academic' },
        { label: 'Placement', value: 'placement' },
      ],
      admin: {
        width: '40%',
      },
    },
    {
      name: 'snapshotDate',
      type: 'date',
      required: true,
      admin: {
        width: '40%',
      },
    },
    {
      name: 'data',
      type: 'json',
      required: true,
      admin: {
        width: '60%',
        description: 'Structured metrics payload powering analytics dashboards.',
      },
    },
    {
      name: 'notes',
      type: 'textarea',
      admin: {
        position: 'sidebar',
      },
    },
  ],
}

