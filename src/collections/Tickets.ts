import type { CollectionConfig } from 'payload'

export const Tickets: CollectionConfig = {
  slug: 'tickets',
  admin: {
    group: 'Engagement',
    useAsTitle: 'subject',
    defaultColumns: ['subject', 'priority', 'status', 'createdAt'],
    components: {
      beforeList: ['@/components/collection-views/TicketsListBanner#TicketsListBanner'],
    },
  },
  access: {
    read: ({ req }) => Boolean(req.user),
  },
  timestamps: true,
  fields: [
    {
      name: 'subject',
      type: 'text',
      required: true,
      admin: {
        width: '60%',
      },
    },
    {
      name: 'description',
      type: 'textarea',
      required: true,
      admin: {
        width: '60%',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'priority',
          type: 'select',
          defaultValue: 'medium',
          options: [
            { label: 'Low', value: 'low' },
            { label: 'Medium', value: 'medium' },
            { label: 'High', value: 'high' },
            { label: 'Urgent', value: 'urgent' },
          ],
          admin: {
            width: '50%',
          },
        },
        {
          name: 'status',
          type: 'select',
          defaultValue: 'open',
          options: [
            { label: 'Open', value: 'open' },
            { label: 'In Progress', value: 'in-progress' },
            { label: 'Resolved', value: 'resolved' },
            { label: 'Closed', value: 'closed' },
          ],
          admin: {
            width: '50%',
            position: 'sidebar',
          },
        },
      ],
    },
    {
      name: 'requester',
      label: 'Requester',
      type: 'group',
      fields: [
        {
          name: 'user',
          type: 'relationship',
          relationTo: 'users',
          admin: {
            width: '33%',
          },
        },
        {
          name: 'guardian',
          type: 'relationship',
          relationTo: 'guardian-profiles',
          admin: {
            width: '33%',
          },
        },
        {
          name: 'student',
          type: 'relationship',
          relationTo: 'student-profiles',
          admin: {
            width: '33%',
          },
        },
      ],
    },
    {
      name: 'assignedTo',
      type: 'relationship',
      relationTo: 'staff-profiles',
      admin: {
        description: 'Support staff handling this ticket.',
        position: 'sidebar',
      },
    },
    {
      name: 'comments',
      type: 'array',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'author',
              type: 'relationship',
              relationTo: 'users',
              admin: {
                width: '40%',
              },
            },
            {
              name: 'createdAt',
              type: 'date',
              admin: {
                width: '30%',
              },
            },
          ],
        },
        {
          name: 'message',
          type: 'textarea',
          admin: {
            width: '100%',
          },
        },
      ],
    },
    {
      name: 'attachments',
      type: 'array',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'file',
              type: 'upload',
              relationTo: 'media' as any,
              admin: {
                width: '60%',
              },
            },
            {
              name: 'label',
              type: 'text',
              admin: {
                width: '40%',
              },
            },
          ],
        },
      ],
    },
  ],
}

