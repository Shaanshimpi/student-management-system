import type { CollectionConfig } from 'payload'

export const Tracks: CollectionConfig = {
  slug: 'tracks',
  admin: {
    group: 'Curriculum',
    useAsTitle: 'name',
    defaultColumns: ['name', 'institute', 'level', 'durationWeeks'],
  },
  access: {
    read: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: 'classGroups',
      type: 'join',
      on: 'track',
      collection: 'class-groups',
    },
    {
      name: 'modules',
      type: 'join',
      on: 'track',
      collection: 'modules',
    },
    {
      name: 'subjects',
      type: 'join',
      on: 'track',
      collection: 'subjects',
    },
    {
      name: 'enrollments',
      type: 'join',
      on: 'track',
      collection: 'enrollments',
    },
    {
      name: 'feeStructures',
      type: 'join',
      on: 'track',
      collection: 'fee-structures',
    },
    {
      name: 'institute',
      type: 'relationship',
      relationTo: 'institutes' as any,
      required: true,
      admin: {
        width: '50%',
      },
    },
    {
      name: 'name',
      type: 'text',
      required: true,
      admin: {
        width: '50%',
      },
    },
    {
      name: 'code',
      type: 'text',
      required: true,
      admin: {
        description: 'Short identifier (e.g., FS-WEB).',
        width: '50%',
      },
      hooks: {
        beforeChange: [
          ({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value),
        ],
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'level',
          type: 'select',
          options: [
            { label: 'Foundation', value: 'foundation' },
            { label: 'Professional', value: 'professional' },
            { label: 'Advanced', value: 'advanced' },
          ],
          defaultValue: 'professional',
          admin: {
            width: '50%',
          },
        },
        {
          name: 'mode',
          type: 'select',
          options: [
            { label: 'Full-Time', value: 'full-time' },
            { label: 'Part-Time', value: 'part-time' },
            { label: 'Self-Paced', value: 'self-paced' },
          ],
          defaultValue: 'full-time',
          admin: {
            width: '50%',
          },
        },
      ],
    },
    {
      name: 'durationWeeks',
      type: 'number',
      admin: {
        description: 'Planned duration in weeks.',
        width: '33%',
      },
    },
    {
      name: 'summary',
      type: 'textarea',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'outcomes',
      type: 'array',
      labels: {
        singular: 'Outcome',
        plural: 'Outcomes',
      },
      fields: [
        {
          name: 'description',
          type: 'text',
          admin: {
            width: '100%',
          },
        },
      ],
    },
    {
      name: 'resources',
      type: 'array',
      admin: {
        description: 'Link supporting resources such as syllabi, brochures, etc.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'title',
              type: 'text',
              admin: {
                width: '50%',
              },
            },
            {
              name: 'link',
              type: 'text',
              admin: {
                width: '50%',
              },
            },
          ],
        },
      ],
    },
  ],
}

