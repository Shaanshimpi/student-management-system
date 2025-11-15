import type { CollectionConfig } from 'payload'

export const Institutes: CollectionConfig = {
  slug: 'institutes',
  admin: {
    group: 'Tenancy',
    useAsTitle: 'name',
    defaultColumns: ['name', 'code', 'timezone'],
    description: 'Top-level institute entities. Branches and cohorts inherit from here.',
  },
  access: {
    read: ({ req }) => Boolean(req.user),
  },
  fields: [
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
              unique: true,
              admin: {
                description: 'Short identifier used across the platform (e.g. CODEHUB).',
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
                placeholder: 'Optional overview for admins and mentors.',
                position: 'sidebar',
              },
            },
            {
              name: 'branding',
              label: 'Branding',
              type: 'group',
              fields: [
                {
                  name: 'logo',
                  type: 'upload',
                  relationTo: 'media' as any,
                  admin: {
                    width: '40%',
                  },
                },
                {
                  name: 'primaryColor',
                  type: 'text',
                  admin: {
                    placeholder: '#0E5CAD',
                    width: '30%',
                  },
                },
                {
                  name: 'secondaryColor',
                  type: 'text',
                  admin: {
                    placeholder: '#FDBA4D',
                    width: '30%',
                  },
                },
              ],
            },
          ],
        },
        {
          label: 'Contact',
          fields: [
            {
              type: 'row',
              fields: [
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
              ],
            },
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
          ],
        },
        {
          label: 'Settings',
          fields: [
            {
              name: 'timezone',
              type: 'select',
              required: true,
              defaultValue: 'Asia/Kolkata',
              options: [
                { label: 'UTC', value: 'UTC' },
                { label: 'Asia/Kolkata', value: 'Asia/Kolkata' },
                { label: 'Asia/Dubai', value: 'Asia/Dubai' },
                { label: 'Europe/London', value: 'Europe/London' },
                { label: 'America/New_York', value: 'America/New_York' },
              ],
              admin: {
                width: '40%',
              },
            },
            {
              name: 'policies',
              type: 'array',
              labels: {
                singular: 'Policy',
                plural: 'Policies',
              },
              admin: {
                description: 'Store key policy notes visible to institute admins.',
              },
              fields: [
                {
                  name: 'title',
                  type: 'text',
                  required: true,
                },
                {
                  name: 'details',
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

