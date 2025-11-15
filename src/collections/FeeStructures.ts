import type { CollectionConfig } from 'payload'

export const FeeStructures: CollectionConfig = {
  slug: 'fee-structures',
  admin: {
    group: 'Finance',
    useAsTitle: 'name',
    defaultColumns: ['name', 'institute', 'batch', 'currency'],
    components: {
      beforeList: ['@/components/collection-views/FeeStructuresListBanner#FeeStructuresListBanner'],
    },
  },
  access: {
    read: ({ req }) => Boolean(req.user),
  },
  fields: [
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
      type: 'row',
      fields: [
        {
          name: 'batch',
          type: 'relationship',
          relationTo: 'batches',
          admin: {
            description: 'Optional: link to a specific batch.',
            width: '50%',
          },
        },
        {
          name: 'track',
          type: 'relationship',
          relationTo: 'tracks',
          admin: {
            description: 'Optional: tie to a specific track.',
            width: '50%',
          },
        },
      ],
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
        description: 'Internal identifier.',
        width: '50%',
      },
    },
    {
      name: 'currency',
      type: 'select',
      options: [
        { label: 'INR', value: 'INR' },
        { label: 'USD', value: 'USD' },
        { label: 'EUR', value: 'EUR' },
      ],
      defaultValue: 'INR',
      admin: {
        width: '33%',
      },
    },
    {
      name: 'components',
      type: 'array',
      labels: {
        singular: 'Fee Component',
        plural: 'Fee Components',
      },
      admin: {
        description: 'Breakdown of tuition, materials, deposits, etc.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'label',
              type: 'text',
              required: true,
              admin: {
                width: '40%',
              },
            },
            {
              name: 'amount',
              type: 'number',
              required: true,
              admin: {
                width: '20%',
              },
            },
            {
              name: 'frequency',
              type: 'select',
              options: [
                { label: 'One-time', value: 'one-time' },
                { label: 'Monthly', value: 'monthly' },
                { label: 'Quarterly', value: 'quarterly' },
                { label: 'Per Module', value: 'per-module' },
              ],
              defaultValue: 'one-time',
              admin: {
                width: '20%',
              },
            },
            {
              name: 'dueOffsetDays',
              type: 'number',
              admin: {
                description: 'Days after enrollment to become due.',
                width: '20%',
              },
            },
          ],
        },
      ],
    },
    {
      name: 'taxRate',
      type: 'number',
      admin: {
        description: 'Optional percentage applied to invoices.',
        width: '33%',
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

