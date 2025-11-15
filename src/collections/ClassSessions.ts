import type { CollectionConfig } from 'payload'

export const ClassSessions: CollectionConfig = {
  slug: 'class-sessions',
  admin: {
    group: 'Curriculum',
    useAsTitle: 'title',
    defaultColumns: ['title', 'classGroup', 'date', 'status'],
    components: {
      beforeList: ['@/components/collection-views/ClassSessionsListBanner#ClassSessionsListBanner'],
    },
  },
  access: {
    read: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      admin: {
        width: '60%',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'classGroup',
          type: 'relationship',
          relationTo: 'class-groups',
          required: true,
          admin: {
            width: '50%',
          },
        },
        {
          name: 'mentor',
          type: 'relationship',
          relationTo: 'mentor-profiles',
          admin: {
            width: '50%',
            description: 'Primary mentor running this session.',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'module',
          type: 'relationship',
          relationTo: 'modules',
          admin: {
            width: '50%',
          },
        },
        {
          name: 'subject',
          type: 'relationship',
          relationTo: 'subjects',
          admin: {
            width: '50%',
            description: 'Optional subject focus for filtering.',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'date',
          type: 'date',
          required: true,
          admin: {
            width: '40%',
            description: 'Planned session date.',
          },
        },
        {
          name: 'startTime',
          type: 'text',
          admin: {
            width: '30%',
          },
        },
        {
          name: 'endTime',
          type: 'text',
          admin: {
            width: '30%',
          },
        },
      ],
    },
    {
      name: 'location',
      type: 'text',
      admin: {
        width: '50%',
      },
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'scheduled',
      options: [
        { label: 'Scheduled', value: 'scheduled' },
        { label: 'In Progress', value: 'in-progress' },
        { label: 'Completed', value: 'completed' },
        { label: 'Cancelled', value: 'cancelled' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'recordingLink',
      type: 'text',
      admin: {
        position: 'sidebar',
        description: 'Paste the meeting recording URL if available.',
      },
    },
    {
      name: 'notes',
      type: 'textarea',
      admin: {
        position: 'sidebar',
        description: 'Internal notes or prep checklist.',
      },
    },
  ],
}

