import type { CollectionConfig } from 'payload'

export const Enrollments: CollectionConfig = {
  slug: 'enrollments',
  admin: {
    group: 'Operations',
    useAsTitle: 'enrollmentNumber',
    defaultColumns: ['enrollmentNumber', 'student', 'batch', 'status'],
    components: {
      beforeList: ['@/components/collection-views/EnrollmentsListBanner#EnrollmentsListBanner'],
    },
  },
  access: {
    read: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: 'enrollmentNumber',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        width: '40%',
        description: 'External or internal reference for this enrollment.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'student',
          type: 'relationship',
          relationTo: 'student-profiles',
          required: true,
          admin: {
            width: '60%',
          },
        },
        {
          name: 'batch',
          type: 'relationship',
          relationTo: 'batches',
          required: true,
          admin: {
            width: '40%',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'track',
          type: 'relationship',
          relationTo: 'tracks',
          admin: {
            width: '50%',
            description: 'Optional academic track for reporting.',
          },
        },
        {
          name: 'classGroup',
          type: 'relationship',
          relationTo: 'class-groups',
          admin: {
            width: '50%',
          },
        },
      ],
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'active',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Active', value: 'active' },
        { label: 'Completed', value: 'completed' },
        { label: 'Dropped', value: 'dropped' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'joinedOn',
          type: 'date',
          admin: {
            width: '50%',
            description: 'When the learner officially joined.',
          },
        },
        {
          name: 'leftOn',
          type: 'date',
          admin: {
            width: '50%',
            description: 'Fill when the learner exits or graduates.',
          },
        },
      ],
    },
    {
      name: 'source',
      type: 'select',
      options: [
        { label: 'Website', value: 'website' },
        { label: 'Referral', value: 'referral' },
        { label: 'Walk-In', value: 'walkin' },
        { label: 'Agency', value: 'agency' },
      ],
      admin: {
        width: '50%',
      },
    },
    {
      name: 'notes',
      type: 'textarea',
      admin: {
        position: 'sidebar',
        description: 'Handovers, risks, or next actions.',
      },
    },
  ],
}

