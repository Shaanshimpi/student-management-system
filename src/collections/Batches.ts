import type { CollectionConfig } from 'payload'

export const Batches: CollectionConfig = {
  slug: 'batches',
  admin: {
    group: 'Cohort Planning',
    useAsTitle: 'name',
    defaultColumns: ['name', 'institute', 'startDate', 'endDate', 'isActive'],
  },
  access: {
    read: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: 'classGroups',
      type: 'join',
      on: 'batch',
      collection: 'class-groups',
    },
    {
      name: 'students',
      type: 'join',
      on: 'batch',
      collection: 'student-profiles',
    },
    {
      name: 'enrollments',
      type: 'join',
      on: 'batch',
      collection: 'enrollments',
    },
    {
      name: 'feeStructures',
      type: 'join',
      on: 'batch',
      collection: 'fee-structures',
    },
    {
      name: 'institute',
      type: 'relationship',
      relationTo: 'institutes' as any,
      required: true,
      admin: {
        description: 'Batches are scoped per institute.',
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
          name: 'startDate',
          type: 'date',
          required: true,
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
      name: 'isActive',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description: 'Mark inactive when the batch has concluded.',
        position: 'sidebar',
      },
    },
    {
      name: 'capacity',
      type: 'number',
      admin: {
        description: 'Optional seat capacity for this batch.',
        position: 'sidebar',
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

