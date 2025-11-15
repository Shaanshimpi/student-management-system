import type { CollectionConfig } from 'payload'

export const Subjects: CollectionConfig = {
  slug: 'subjects',
  admin: {
    group: 'Curriculum',
    useAsTitle: 'name',
    defaultColumns: ['name', 'track', 'category'],
  },
  access: {
    read: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: 'classSessions',
      type: 'join',
      on: 'subject',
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
      name: 'code',
      type: 'text',
      admin: {
        description: 'Optional short code.',
        width: '50%',
      },
    },
    {
      name: 'category',
      type: 'select',
      options: [
        { label: 'Core', value: 'core' },
        { label: 'Elective', value: 'elective' },
        { label: 'Capstone', value: 'capstone' },
      ],
      defaultValue: 'core',
      admin: {
        width: '50%',
      },
    },
    {
      name: 'modules',
      type: 'relationship',
      relationTo: 'modules',
      hasMany: true,
      admin: {
        description: 'Which modules cover this subject.',
        position: 'sidebar',
      },
    },
    {
      name: 'mentors',
      type: 'relationship',
      relationTo: 'mentor-profiles',
      hasMany: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'description',
      type: 'textarea',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'resources',
      type: 'array',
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

