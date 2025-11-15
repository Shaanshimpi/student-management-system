import type { CollectionConfig } from 'payload'

export const FinancialAid: CollectionConfig = {
  slug: 'financial-aid',
  admin: {
    group: 'Finance',
    useAsTitle: 'name',
    defaultColumns: ['name', 'type', 'amount', 'status'],
  },
  access: {
    read: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      admin: {
        width: '50%',
      },
    },
    {
      name: 'type',
      type: 'select',
      options: [
        { label: 'Scholarship', value: 'scholarship' },
        { label: 'Discount', value: 'discount' },
        { label: 'Grant', value: 'grant' },
        { label: 'Loan', value: 'loan' },
      ],
      defaultValue: 'scholarship',
      admin: {
        width: '50%',
      },
    },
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
      admin: {
        width: '40%',
      },
    },
    {
      name: 'amount',
      type: 'number',
      required: true,
      admin: {
        width: '33%',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'effectiveFrom',
          type: 'date',
          admin: {
            width: '50%',
          },
        },
        {
          name: 'effectiveTo',
          type: 'date',
          admin: {
            width: '50%',
          },
        },
      ],
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Approved', value: 'approved' },
        { label: 'Pending', value: 'pending' },
        { label: 'Revoked', value: 'revoked' },
      ],
      defaultValue: 'approved',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'conditions',
      type: 'textarea',
      admin: {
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

