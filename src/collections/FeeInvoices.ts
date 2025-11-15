import type { CollectionConfig } from 'payload'

export const FeeInvoices: CollectionConfig = {
  slug: 'fee-invoices',
  admin: {
    group: 'Finance',
    useAsTitle: 'invoiceNumber',
    defaultColumns: ['invoiceNumber', 'student', 'status', 'total', 'dueDate'],
    components: {
      beforeList: ['@/components/collection-views/FeeInvoicesListBanner#FeeInvoicesListBanner'],
    },
  },
  access: {
    read: ({ req }) => Boolean(req.user),
  },
  timestamps: true,
  fields: [
    {
      name: 'invoiceNumber',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        width: '40%',
        description: 'Ledger reference that should remain unique.',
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
          name: 'enrollment',
          type: 'relationship',
          relationTo: 'enrollments',
          admin: {
            width: '40%',
            description: 'Optional link back to the enrollment.',
          },
        },
      ],
    },
    {
      name: 'feeStructure',
      type: 'relationship',
      relationTo: 'fee-structures',
      required: true,
      admin: {
        width: '60%',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'issueDate',
          type: 'date',
          required: true,
          admin: {
            width: '50%',
          },
        },
        {
          name: 'dueDate',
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
      defaultValue: 'pending',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Partial', value: 'partial' },
        { label: 'Paid', value: 'paid' },
        { label: 'Overdue', value: 'overdue' },
        { label: 'Cancelled', value: 'cancelled' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'lineItems',
      type: 'array',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'label',
              type: 'text',
              required: true,
              admin: {
                width: '70%',
              },
            },
            {
              name: 'amount',
              type: 'number',
              required: true,
              admin: {
                width: '30%',
              },
            },
          ],
        },
      ],
    },
    {
      name: 'discounts',
      type: 'array',
      admin: {
        description: 'Track applied scholarships or discounts.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'label',
              type: 'text',
              admin: {
                width: '70%',
              },
            },
            {
              name: 'amount',
              type: 'number',
              admin: {
                width: '30%',
              },
            },
          ],
        },
      ],
    },
    {
      name: 'taxAmount',
      type: 'number',
      admin: {
        width: '33%',
      },
    },
    {
      name: 'total',
      type: 'number',
      required: true,
      admin: {
        width: '33%',
        description: 'Sum after discounts and tax.',
      },
    },
    {
      name: 'balance',
      type: 'number',
      required: true,
      admin: {
        width: '33%',
        description: 'Outstanding amount after payments.',
      },
    },
    {
      name: 'notes',
      type: 'textarea',
      admin: {
        position: 'sidebar',
        description: 'Finance-only remarks, escalations, or follow-ups.',
      },
    },
  ],
}

