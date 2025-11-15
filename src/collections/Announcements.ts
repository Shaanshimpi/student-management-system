import type { CollectionConfig } from 'payload'

export const Announcements: CollectionConfig = {
  slug: 'announcements',
  admin: {
    group: 'Engagement',
    useAsTitle: 'title',
    defaultColumns: ['title', 'institute', 'priority', 'publishAt'],
    components: {
      beforeList: ['@/components/collection-views/AnnouncementsListBanner#AnnouncementsListBanner'],
    },
  },
  timestamps: true,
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
      name: 'title',
      type: 'text',
      required: true,
      admin: {
        width: '50%',
      },
    },
    {
      name: 'body',
      type: 'richText',
      required: true,
      admin: {
        description: 'Compose the announcement content shown across channels.',
      },
    },
    {
      name: 'priority',
      type: 'select',
      options: [
        { label: 'Low', value: 'low' },
        { label: 'Normal', value: 'normal' },
        { label: 'High', value: 'high' },
        { label: 'Critical', value: 'critical' },
      ],
      defaultValue: 'normal',
      admin: {
        position: 'sidebar',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'publishAt',
          type: 'date',
          admin: {
            width: '50%',
            description: 'Schedule when the announcement should go live.',
          },
        },
        {
          name: 'expiresAt',
          type: 'date',
          admin: {
            width: '50%',
            description: 'Optional end date to stop distribution.',
          },
        },
      ],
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
        width: '60%',
        description: 'Choose delivery channels; defaults to in-app only.',
      },
    },
    {
      name: 'audience',
      label: 'Audience Filters',
      type: 'group',
      fields: [
        {
          name: 'branches',
          type: 'relationship',
          relationTo: 'branches' as any,
          hasMany: true,
          admin: {
            width: '33%',
          },
        },
        {
          name: 'classGroups',
          type: 'relationship',
          relationTo: 'class-groups',
          hasMany: true,
          admin: {
            width: '33%',
          },
        },
        {
          name: 'roles',
          type: 'relationship',
          relationTo: 'roles',
          hasMany: true,
          admin: {
            width: '33%',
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

