import type { CollectionConfig } from 'payload'

export const StaffProfiles: CollectionConfig = {
  slug: 'staff-profiles',
  admin: {
    group: 'People',
    useAsTitle: 'user',
    defaultColumns: ['user', 'title', 'department'],
  },
  access: {
    read: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      unique: true,
      admin: {
        width: '50%',
      },
    },
    {
      name: 'institute',
      type: 'relationship',
      relationTo: 'institutes' as any,
      admin: {
        width: '50%',
      },
    },
    {
      name: 'branch',
      type: 'relationship',
      relationTo: 'branches' as any,
      admin: {
        width: '50%',
      },
    },
    {
      name: 'title',
      type: 'text',
      admin: {
        width: '50%',
      },
    },
    {
      name: 'department',
      type: 'text',
      admin: {
        width: '50%',
      },
    },
    {
      name: 'joinedOn',
      type: 'date',
      admin: {
        width: '33%',
      },
    },
    {
      name: 'documents',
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
    {
      name: 'notes',
      type: 'textarea',
      admin: {
        position: 'sidebar',
      },
    },
  ],
}

