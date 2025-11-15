import type { CollectionConfig } from 'payload'

export const Roles: CollectionConfig = {
  slug: 'roles',
  admin: {
    group: 'People',
    useAsTitle: 'name',
    defaultColumns: ['name', 'institute', 'description'],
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
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        width: '50%',
      },
      hooks: {
        beforeChange: [
          ({ value }) =>
            typeof value === 'string'
              ? value
                  .trim()
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, '-')
                  .replace(/(^-|-$)/g, '')
              : value,
        ],
      },
    },
    {
      name: 'institute',
      type: 'relationship',
      relationTo: 'institutes' as any,
      admin: {
        description: 'Optional. Leave blank for roles that span all institutes.',
        width: '50%',
      },
    },
    {
      name: 'description',
      type: 'textarea',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'permissions',
      type: 'json',
      admin: {
        description: 'Store structured permission flags or scopes.',
        width: '60%',
      },
    },
  ],
}

