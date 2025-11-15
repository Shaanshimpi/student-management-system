import type { CollectionConfig } from 'payload'

export const GuardianProfiles: CollectionConfig = {
  slug: 'guardian-profiles',
  admin: {
    group: 'People',
    useAsTitle: 'primaryContactName',
    defaultColumns: ['primaryContactName', 'email', 'phone'],
  },
  access: {
    read: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      unique: true,
      admin: {
        description: 'Link if the guardian has portal access.',
        width: '50%',
      },
    },
    {
      name: 'primaryContactName',
      type: 'text',
      required: true,
      admin: {
        width: '50%',
      },
    },
    {
      name: 'relationshipToStudent',
      type: 'text',
      admin: {
        width: '50%',
      },
    },
    {
      name: 'phone',
      type: 'text',
      admin: {
        width: '50%',
      },
    },
    {
      name: 'email',
      type: 'email',
      admin: {
        width: '50%',
      },
    },
    {
      name: 'students',
      type: 'relationship',
      relationTo: 'student-profiles',
      hasMany: true,
      admin: {
        description: 'Associate this guardian with one or more students.',
        position: 'sidebar',
      },
    },
    {
      name: 'address',
      type: 'textarea',
      admin: {
        width: '60%',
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

