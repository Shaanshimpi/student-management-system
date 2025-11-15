import type { CollectionConfig } from 'payload'

export const Notifications: CollectionConfig = {
  slug: 'notifications',
  admin: {
    group: 'Engagement',
    defaultColumns: ['title', 'status', 'channels', 'sentAt'],
    components: {
      beforeList: ['@/components/collection-views/NotificationsListBanner#NotificationsListBanner'],
    },
  },
  access: {
    read: ({ req }) => Boolean(req.user),
  },
  timestamps: true,
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      admin: {
        width: '50%',
      },
    },
    {
      name: 'message',
      type: 'textarea',
      required: true,
      admin: {
        width: '60%',
        description: 'Body text delivered to recipients (HTML supported for email).',
      },
    },
    {
      name: 'channels',
      type: 'select',
      hasMany: true,
      options: [
        { label: 'Email', value: 'email' },
        { label: 'SMS', value: 'sms' },
        { label: 'Push', value: 'push' },
        { label: 'In-App', value: 'in-app' },
      ],
      defaultValue: ['in-app'],
      admin: {
        width: '40%',
      },
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'draft',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Scheduled', value: 'scheduled' },
        { label: 'Sent', value: 'sent' },
        { label: 'Failed', value: 'failed' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'sentAt',
      type: 'date',
      admin: {
        width: '40%',
      },
    },
    {
      name: 'announcement',
      type: 'relationship',
      relationTo: 'announcements',
      admin: {
        description: 'Optional link if generated from an announcement.',
        width: '50%',
      },
    },
    {
      name: 'event',
      type: 'relationship',
      relationTo: 'events',
      admin: {
        description: 'Optional link if generated from an event.',
        width: '50%',
      },
    },
    {
      name: 'recipients',
      type: 'relationship',
      relationTo: 'users',
      hasMany: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'payload',
      type: 'json',
      admin: {
        description: 'Raw metadata sent to the channel providers.',
        width: '60%',
      },
    },
  ],
}

