import type { CollectionConfig } from 'payload'

export const LeaveRequests: CollectionConfig = {
  slug: 'leave-requests',
  admin: {
    group: 'Operations',
    useAsTitle: 'subject',
    defaultColumns: ['subject', 'requesterType', 'status', 'startDate', 'endDate'],
    components: {
      beforeList: ['@/components/collection-views/LeaveRequestsListBanner#LeaveRequestsListBanner'],
    },
  },
  access: {
    read: ({ req }) => Boolean(req.user),
  },
  timestamps: true,
  fields: [
    {
      name: 'requesterType',
      type: 'select',
      options: [
        { label: 'Student', value: 'student' },
        { label: 'Mentor', value: 'mentor' },
        { label: 'Staff', value: 'staff' },
      ],
      defaultValue: 'student',
      required: true,
      admin: {
        width: '40%',
        description: 'Determines which profile selector to show.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'student',
          type: 'relationship',
          relationTo: 'student-profiles',
          admin: {
            width: '33%',
            condition: (_, siblingData) => siblingData?.requesterType === 'student',
          },
        },
        {
          name: 'mentor',
          type: 'relationship',
          relationTo: 'mentor-profiles',
          admin: {
            width: '33%',
            condition: (_, siblingData) => siblingData?.requesterType === 'mentor',
          },
        },
        {
          name: 'staff',
          type: 'relationship',
          relationTo: 'staff-profiles',
          admin: {
            width: '33%',
            condition: (_, siblingData) => siblingData?.requesterType === 'staff',
          },
        },
      ],
    },
    {
      name: 'subject',
      type: 'text',
      required: true,
      admin: {
        width: '60%',
      },
    },
    {
      name: 'reason',
      type: 'textarea',
      required: true,
      admin: {
        width: '60%',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'startDate',
          type: 'date',
          required: true,
          admin: {
            width: '50%',
            description: 'First day away from classes or duties.',
          },
        },
        {
          name: 'endDate',
          type: 'date',
          admin: {
            width: '50%',
            description: 'Leave end date, leave blank for single-day.',
          },
        },
      ],
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'pending',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Approved', value: 'approved' },
        { label: 'Rejected', value: 'rejected' },
        { label: 'Escalated', value: 'escalated' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'approvals',
      type: 'array',
      labels: {
        singular: 'Approval Step',
        plural: 'Approval Steps',
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'reviewer',
              type: 'relationship',
              relationTo: 'staff-profiles',
              admin: {
                width: '35%',
              },
            },
            {
              name: 'status',
              type: 'select',
              options: [
                { label: 'Pending', value: 'pending' },
                { label: 'Approved', value: 'approved' },
                { label: 'Rejected', value: 'rejected' },
              ],
              defaultValue: 'pending',
              admin: {
                width: '20%',
              },
            },
            {
              name: 'timestamp',
              type: 'date',
              admin: {
                width: '20%',
              },
            },
          ],
        },
        {
          name: 'comment',
          type: 'textarea',
          admin: {
            width: '100%',
          },
        },
      ],
    },
    {
      name: 'attachments',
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
  ],
}

