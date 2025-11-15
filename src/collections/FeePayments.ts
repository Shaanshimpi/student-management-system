import type { CollectionConfig } from 'payload'

export const FeePayments: CollectionConfig = {
  slug: 'fee-payments',
  admin: {
    group: 'Finance',
    defaultColumns: ['receiptNumber', 'invoice', 'amount', 'status', 'paymentDate'],
  },
  access: {
    read: ({ req }) => Boolean(req.user),
  },
  timestamps: true,
  fields: [
    {
      name: 'receiptNumber',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        width: '40%',
        description: 'Auto-generated or manual receipt identifier.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'invoice',
          type: 'relationship',
          relationTo: 'fee-invoices',
          required: true,
          admin: {
            width: '60%',
          },
        },
        {
          name: 'paymentDate',
          type: 'date',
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
          name: 'amount',
          type: 'number',
          required: true,
          admin: {
            width: '50%',
          },
        },
        {
          name: 'method',
          type: 'select',
          options: [
            { label: 'Cash', value: 'cash' },
            { label: 'Card', value: 'card' },
            { label: 'Bank Transfer', value: 'bank-transfer' },
            { label: 'UPI', value: 'upi' },
            { label: 'Online Gateway', value: 'online' },
          ],
          defaultValue: 'online',
          admin: {
            width: '50%',
          },
        },
      ],
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'completed',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Completed', value: 'completed' },
        { label: 'Failed', value: 'failed' },
        { label: 'Refunded', value: 'refunded' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'reference',
      type: 'text',
      admin: {
        description: 'Transaction reference or gateway ID.',
        width: '60%',
      },
    },
    {
      name: 'receivedBy',
      type: 'relationship',
      relationTo: 'staff-profiles',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'attachments',
      type: 'array',
      fields: [
        {
          name: 'file',
          type: 'upload',
          relationTo: 'media' as any,
        },
        {
          name: 'label',
          type: 'text',
        },
      ],
    },
    {
      name: 'notes',
      type: 'textarea',
      admin: {
        position: 'sidebar',
        description: 'Finance-only notes or exception handling.',
      },
    },
  ],
}

