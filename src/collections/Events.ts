import type { CollectionConfig } from 'payload'

export const Events: CollectionConfig = {
  slug: 'events',
  admin: {
    group: 'Engagement',
    useAsTitle: 'name',
    defaultColumns: ['name', 'institute', 'startDateTime', 'location'],
    components: {
      beforeList: ['@/components/collection-views/EventsListBanner#EventsListBanner'],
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
      name: 'name',
      type: 'text',
      required: true,
      admin: {
        width: '50%',
      },
    },
    {
      name: 'description',
      type: 'richText',
      admin: {
        description: 'Details shown on event pages and reminders.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'startDateTime',
          type: 'date',
          required: true,
          admin: {
            width: '50%',
            description: 'Date/time when the event begins.',
          },
        },
        {
          name: 'endDateTime',
          type: 'date',
          admin: {
            width: '50%',
            description: 'Optional end date/time.',
          },
        },
      ],
    },
    {
      name: 'location',
      type: 'text',
      admin: {
        width: '60%',
      },
    },
    {
      name: 'isMandatory',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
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
      name: 'rsvp',
      label: 'RSVP Settings',
      type: 'group',
      fields: [
        {
          name: 'required',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            width: '30%',
          },
        },
        {
          name: 'maxAttendees',
          type: 'number',
          admin: {
            width: '35%',
          },
        },
        {
          name: 'deadline',
          type: 'date',
          admin: {
            width: '35%',
          },
        },
      ],
    },
  ],
}

