import type { CollectionConfig } from 'payload'

export const MentorProfiles: CollectionConfig = {
  slug: 'mentor-profiles',
  admin: {
    group: 'People',
    useAsTitle: 'user',
    defaultColumns: ['user', 'primaryInstitute', 'experienceYears'],
    components: {
      beforeList: ['@/components/collection-views/MentorProfilesListBanner#MentorProfilesListBanner'],
    },
  },
  access: {
    read: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: 'classGroups',
      type: 'join',
      on: 'mentors',
      collection: 'class-groups',
    },
    {
      name: 'classSessions',
      type: 'join',
      on: 'mentor',
      collection: 'class-sessions',
    },
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      unique: true,
      admin: {
        description: 'Each mentor profile is linked to one user account.',
        width: '50%',
      },
    },
    {
      name: 'primaryInstitute',
      type: 'relationship',
      relationTo: 'institutes' as any,
      admin: {
        description: 'Default institute shown in dashboards and filters.',
        width: '50%',
      },
    },
    {
      name: 'primaryBranch',
      type: 'relationship',
      relationTo: 'branches' as any,
      admin: {
        width: '50%',
      },
    },
    {
      name: 'bio',
      type: 'textarea',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'experienceYears',
      type: 'number',
      admin: {
        description: 'Total years of professional experience.',
        width: '30%',
      },
    },
    {
      name: 'expertise',
      type: 'array',
      labels: {
        singular: 'Expertise',
        plural: 'Expertise Areas',
      },
      fields: [
        {
          name: 'label',
          type: 'text',
          admin: {
            width: '100%',
          },
        },
      ],
    },
    {
      name: 'availability',
      type: 'group',
      fields: [
        {
          name: 'preferredModes',
          type: 'select',
          hasMany: true,
          options: [
            { label: 'Onsite', value: 'onsite' },
            { label: 'Online', value: 'online' },
            { label: 'Hybrid', value: 'hybrid' },
          ],
          admin: {
            width: '60%',
          },
        },
        {
          name: 'weeklyHours',
          type: 'number',
          admin: {
            width: '40%',
          },
        },
      ],
    },
  ],
}

