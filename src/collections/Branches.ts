import type { CollectionConfig } from 'payload'

export const Branches: CollectionConfig = {
  slug: 'branches',
  admin: {
    group: 'Tenancy',
    useAsTitle: 'name',
    defaultColumns: ['name', 'code', 'institute', 'timezone', 'isPrimary'],
  },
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
        description: 'Branches are scoped to a single institute.',
        width: '50%',
      },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Profile',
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
              name: 'code',
              type: 'text',
              required: true,
              admin: {
                description: 'Short identifier such as BR-MAIN.',
                width: '50%',
              },
              hooks: {
                beforeChange: [
                  ({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value),
                ],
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
              name: 'timezone',
              type: 'select',
              defaultValue: 'Asia/Kolkata',
              options: [
                { label: 'UTC', value: 'UTC' },
                { label: 'Asia/Kolkata', value: 'Asia/Kolkata' },
                { label: 'Asia/Dubai', value: 'Asia/Dubai' },
                { label: 'Europe/London', value: 'Europe/London' },
                { label: 'America/New_York', value: 'America/New_York' },
              ],
              admin: {
                width: '50%',
              },
            },
            {
              name: 'isPrimary',
              type: 'checkbox',
              defaultValue: false,
              admin: {
                description: 'Marks the flagship branch for the institute.',
                position: 'sidebar',
              },
            },
          ],
        },
        {
          label: 'Location',
          fields: [
            {
              name: 'address',
              label: 'Address',
              type: 'group',
              fields: [
                {
                  name: 'line1',
                  type: 'text',
                  admin: {
                    width: '50%',
                  },
                },
                {
                  name: 'line2',
                  type: 'text',
                  admin: {
                    width: '50%',
                  },
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'city',
                      type: 'text',
                      admin: {
                        width: '33%',
                      },
                    },
                    {
                      name: 'state',
                      type: 'text',
                      admin: {
                        width: '33%',
                      },
                    },
                    {
                      name: 'postalCode',
                      type: 'text',
                      admin: {
                        width: '34%',
                      },
                    },
                  ],
                },
                {
                  name: 'country',
                  type: 'text',
                },
              ],
            },
            {
              name: 'location',
              type: 'point',
              admin: {
                description: 'Optional map pin for routing and on-site logistics.',
              },
            },
          ],
        },
        {
          label: 'Notes',
          fields: [
            {
              name: 'notes',
              type: 'array',
              admin: {
                description: 'Free-form notes or logistical details for this branch.',
              },
              fields: [
                {
                  name: 'title',
                  type: 'text',
                },
                {
                  name: 'body',
                  type: 'textarea',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}

