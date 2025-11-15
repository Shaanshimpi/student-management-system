import type { GlobalConfig } from 'payload'

export const Branding: GlobalConfig = {
  slug: 'branding',
  label: 'Branding',
  access: {
    read: () => true,
  },
  admin: {
    group: 'Platform',
    description: 'Controls global colors, logos, and hero content shared across the portals.',
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Identity',
          fields: [
            {
              name: 'siteTitle',
              type: 'text',
              required: true,
              localized: true,
              admin: {
                description: 'Displayed in browser titles and admin dashboard hero card.',
              },
            },
            {
              name: 'primaryColor',
              type: 'text',
              required: true,
              defaultValue: '#0E5CAD',
            },
            {
              name: 'secondaryColor',
              type: 'text',
              required: true,
              defaultValue: '#FDBA4D',
            },
            {
              name: 'logo',
              type: 'upload',
              relationTo: 'media' as any,
            },
            {
              name: 'loginIllustration',
              type: 'upload',
              relationTo: 'media' as any,
              admin: {
                description: 'Optional artwork displayed on the admin login screen.',
              },
            },
          ],
        },
        {
          label: 'Messaging',
          fields: [
            {
              name: 'tagline',
              type: 'text',
              localized: true,
            },
            {
              name: 'welcomeMessage',
              type: 'textarea',
              localized: true,
              admin: {
                description: 'Short greeting displayed on the dashboard hero widget.',
              },
            },
          ],
        },
      ],
    },
  ],
}

