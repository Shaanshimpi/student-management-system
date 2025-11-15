import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  admin: {
    defaultColumns: ['firstName', 'lastName', 'email', 'systemRole'],
    useAsTitle: 'displayName',
    group: 'People',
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
              name: 'firstName',
              type: 'text',
              required: true,
              admin: {
                width: '50%',
              },
            },
            {
              name: 'lastName',
              type: 'text',
              required: true,
              admin: {
                width: '50%',
              },
            },
            {
              name: 'avatar',
              type: 'upload',
              relationTo: 'media' as any,
              admin: {
                description: 'Optional profile photo.',
                width: '40%',
              },
            },
            {
              name: 'displayName',
              type: 'text',
              admin: {
                readOnly: true,
                description: 'Auto-generated full name used across the admin UI.',
                width: '60%',
              },
              hooks: {
                beforeChange: [
                  ({ siblingData }) => {
                    if (siblingData?.firstName || siblingData?.lastName) {
                      return `${siblingData?.firstName ?? ''} ${siblingData?.lastName ?? ''}`.trim()
                    }
                    return undefined
                  },
                ],
              },
            },
          ],
        },
        {
          label: 'Organizational',
          fields: [
            {
              name: 'systemRole',
              type: 'select',
              required: true,
              defaultValue: 'superAdmin',
              options: [
                { label: 'Super Admin', value: 'superAdmin' },
                { label: 'Institute Admin', value: 'instituteAdmin' },
                { label: 'Mentor', value: 'mentor' },
                { label: 'Student', value: 'student' },
                { label: 'Guardian', value: 'guardian' },
                { label: 'Admissions', value: 'admissions' },
                { label: 'Staff', value: 'staff' },
              ],
              admin: {
                description:
                  'Primary system role controls baseline access. Combine with custom roles for granular permissions.',
                width: '50%',
              },
            },
            {
              name: 'roles',
              type: 'relationship',
              relationTo: 'roles' as any,
              hasMany: true,
              admin: {
                description: 'Attach custom institute-specific roles to refine permissions.',
                width: '50%',
              },
            },
            {
              name: 'institutes',
              type: 'relationship',
              relationTo: 'institutes' as any,
              hasMany: true,
              admin: {
                description: 'Institutes this user can access. Leave empty for super admins.',
                width: '50%',
              },
            },
            {
              name: 'branches',
              type: 'relationship',
              relationTo: 'branches' as any,
              hasMany: true,
              admin: {
                description: 'Limit branch visibility for institute-level users.',
                width: '50%',
              },
            },
            {
              name: 'batches',
              type: 'relationship',
              relationTo: 'batches' as any,
              hasMany: true,
              admin: {
                description: 'Optional: restrict mentors/students to specific batches.',
                width: '50%',
              },
            },
            {
              name: 'isActive',
              type: 'checkbox',
              defaultValue: true,
              admin: {
                description: 'Deactivate to revoke login without deleting the user.',
                position: 'sidebar',
              },
            },
          ],
        },
      ],
    },
  ],
}

