import type { CollectionConfig } from 'payload'

export const ClassGroups: CollectionConfig = {
  slug: 'class-groups',
  admin: {
    group: 'Curriculum',
    useAsTitle: 'name',
    defaultColumns: ['name', 'track', 'batch', 'mode', 'capacity'],
    components: {
      beforeList: ['@/components/collection-views/ClassGroupsListBanner#ClassGroupsListBanner'],
    },
  },
  access: {
    read: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: 'classSessions',
      type: 'join',
      on: 'classGroup',
      collection: 'class-sessions',
    },
    {
      name: 'enrollments',
      type: 'join',
      on: 'classGroup',
      collection: 'enrollments',
    },
    {
      name: 'metricsSnapshots',
      type: 'join',
      on: 'classGroup',
      collection: 'metrics-snapshots',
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
          name: 'track',
          type: 'relationship',
          relationTo: 'tracks',
          required: true,
          admin: {
            width: '50%',
          },
        },
        {
          name: 'batch',
          type: 'relationship',
          relationTo: 'batches',
          required: true,
          admin: {
            width: '50%',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'branch',
          type: 'relationship',
          relationTo: 'branches' as any,
          admin: {
            width: '50%',
          },
        },
        {
          name: 'mode',
          type: 'select',
          options: [
            { label: 'Onsite', value: 'onsite' },
            { label: 'Online', value: 'online' },
            { label: 'Hybrid', value: 'hybrid' },
          ],
          defaultValue: 'onsite',
          admin: {
            width: '50%',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'startDate',
          type: 'date',
          admin: {
            width: '50%',
          },
        },
        {
          name: 'endDate',
          type: 'date',
          admin: {
            width: '50%',
          },
        },
      ],
    },
    {
      name: 'capacity',
      type: 'number',
      admin: {
        position: 'sidebar',
        description: 'Optional seat capacity for this class group.',
      },
    },
    {
      name: 'mentors',
      type: 'relationship',
      relationTo: 'mentor-profiles',
      hasMany: true,
      admin: {
        position: 'sidebar',
        description: 'Mentors assigned to this cohort.',
      },
    },
    {
      name: 'schedule',
      type: 'array',
      labels: {
        singular: 'Schedule Slot',
        plural: 'Schedule Slots',
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'dayOfWeek',
              type: 'select',
              options: [
                { label: 'Monday', value: 'monday' },
                { label: 'Tuesday', value: 'tuesday' },
                { label: 'Wednesday', value: 'wednesday' },
                { label: 'Thursday', value: 'thursday' },
                { label: 'Friday', value: 'friday' },
                { label: 'Saturday', value: 'saturday' },
                { label: 'Sunday', value: 'sunday' },
              ],
              admin: {
                width: '20%',
              },
            },
            {
              name: 'startTime',
              type: 'text',
              admin: {
                width: '20%',
              },
            },
            {
              name: 'endTime',
              type: 'text',
              admin: {
                width: '20%',
              },
            },
            {
              name: 'location',
              type: 'text',
              admin: {
                width: '20%',
              },
            },
            {
              name: 'deliveryMode',
              label: 'Mode',
              type: 'select',
              options: [
                { label: 'In Person', value: 'in-person' },
                { label: 'Live Online', value: 'live-online' },
                { label: 'Hybrid', value: 'hybrid' },
              ],
              admin: {
                width: '20%',
              },
            },
          ],
        },
      ],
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

