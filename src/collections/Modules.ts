import type { CollectionConfig } from 'payload'

export const Modules: CollectionConfig = {
  slug: 'modules',
  admin: {
    group: 'Curriculum',
    useAsTitle: 'name',
    defaultColumns: ['name', 'track', 'sequence', 'durationWeeks'],
  },
  access: {
    read: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: 'classSessions',
      type: 'join',
      on: 'module',
      collection: 'class-sessions',
    },
    {
      name: 'track',
      type: 'relationship',
      relationTo: 'tracks',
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
      type: 'row',
      fields: [
        {
          name: 'sequence',
          type: 'number',
          admin: {
            description: 'Order in the curriculum (lower number = earlier).',
            width: '50%',
          },
        },
        {
          name: 'durationWeeks',
          type: 'number',
          admin: {
            description: 'Estimated weeks to complete this module.',
            width: '50%',
          },
        },
      ],
    },
    {
      name: 'objectives',
      type: 'array',
      labels: {
        singular: 'Objective',
        plural: 'Objectives',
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
      name: 'deliverables',
      type: 'array',
      labels: {
        singular: 'Deliverable',
        plural: 'Deliverables',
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
              name: 'description',
              type: 'textarea',
              admin: {
                width: '50%',
              },
            },
          ],
        },
      ],
    },
    {
      name: 'resources',
      type: 'array',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'label',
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

