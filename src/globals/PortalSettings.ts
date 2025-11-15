import type { GlobalConfig } from 'payload'

export const PortalSettings: GlobalConfig = {
  slug: 'portal-settings',
  label: 'Portal Settings',
  access: {
    read: () => true,
  },
  admin: {
    group: 'Platform',
    description: 'Feature toggles and defaults for student and guardian portals.',
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Access & Localization',
          fields: [
            {
              name: 'allowGuardianAccess',
              type: 'checkbox',
              defaultValue: true,
              admin: {
                description: 'Controls whether guardians can sign in to the portal.',
              },
            },
            {
              name: 'allowStudentSelfService',
              type: 'checkbox',
              defaultValue: true,
              admin: {
                description: 'Disable to restrict students to read-only dashboards.',
              },
            },
            {
              name: 'defaultLocale',
              type: 'select',
              options: [
                { label: 'English (US)', value: 'en-US' },
                { label: 'English (UK)', value: 'en-GB' },
                { label: 'Hindi', value: 'hi-IN' },
                { label: 'Arabic', value: 'ar' },
              ],
              defaultValue: 'en-US',
              admin: {
                description: 'Used when a user account does not specify a locale preference.',
              },
            },
          ],
        },
        {
          label: 'Communication',
          fields: [
            {
              name: 'communicationChannels',
              type: 'select',
              hasMany: true,
              options: [
                { label: 'Email', value: 'email' },
                { label: 'SMS', value: 'sms' },
                { label: 'Push Notifications', value: 'push' },
              ],
              defaultValue: ['email', 'push'],
              admin: {
                description: 'Available channels when composing announcements.',
              },
            },
            {
              name: 'escalationPolicy',
              type: 'array',
              labels: {
                singular: 'Escalation Step',
                plural: 'Escalation Steps',
              },
              fields: [
                {
                  name: 'role',
                  type: 'select',
                  options: [
                    { label: 'School Admin', value: 'schoolAdmin' },
                    { label: 'Principal', value: 'principal' },
                    { label: 'Finance Team', value: 'finance' },
                  ],
                },
                {
                  name: 'responseTimeHours',
                  type: 'number',
                  min: 1,
                  admin: {
                    width: '50%',
                  },
                },
              ],
            },
          ],
        },
        {
          label: 'Dashboards',
          fields: [
            {
              name: 'defaultWidgets',
              type: 'select',
              hasMany: true,
              options: [
                { label: 'Attendance Summary', value: 'attendance-summary' },
                { label: 'Fee Status', value: 'fee-status' },
                { label: 'Upcoming Events', value: 'upcoming-events' },
                { label: 'Announcements', value: 'announcements' },
              ],
              defaultValue: ['attendance-summary', 'upcoming-events', 'announcements'],
            },
            {
              name: 'dashboardMessage',
              type: 'textarea',
              localized: true,
              admin: {
                placeholder: 'Welcome back! Here is what’s happening today...',
              },
            },
          ],
        },
      ],
    },
  ],
}

