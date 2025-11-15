import type { GlobalConfig } from 'payload'

export const ReportTemplates: GlobalConfig = {
  slug: 'report-templates',
  label: 'Report Templates',
  access: {
    read: ({ req }) => Boolean(req.user),
  },
  admin: {
    group: 'Analytics',
    description: 'Predefined report layouts and filters for dashboards or exports.',
  },
  fields: [
    {
      name: 'templates',
      type: 'array',
      labels: {
        singular: 'Report Template',
        plural: 'Report Templates',
      },
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
        },
        {
          name: 'type',
          type: 'select',
          options: [
            { label: 'Attendance', value: 'attendance' },
            { label: 'Finance', value: 'finance' },
            { label: 'Academic', value: 'academic' },
            { label: 'Placement', value: 'placement' },
          ],
          required: true,
        },
        {
          name: 'layout',
          type: 'json',
          admin: {
            description: 'Store chart/table configuration, filters, groupings, etc.',
          },
        },
        {
          name: 'defaultFilters',
          type: 'json',
        },
      ],
    },
  ],
}

