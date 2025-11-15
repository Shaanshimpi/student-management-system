import type { CollectionConfig } from 'payload'

export const AttendanceRecords: CollectionConfig = {
  slug: 'attendance-records',
  admin: {
    group: 'Operations',
    defaultColumns: ['date', 'student', 'classSession', 'status'],
    components: {
      beforeList: ['@/components/collection-views/AttendanceRecordsListBanner#AttendanceRecordsListBanner'],
    },
  },
  access: {
    read: ({ req }) => Boolean(req.user),
  },
  timestamps: true,
  fields: [
    {
      name: 'date',
      type: 'date',
      required: true,
      admin: {
        width: '40%',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'classSession',
          type: 'relationship',
          relationTo: 'class-sessions',
          required: true,
          admin: {
            width: '60%',
          },
        },
        {
          name: 'student',
          type: 'relationship',
          relationTo: 'student-profiles',
          required: true,
          admin: {
            width: '40%',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'mentor',
          type: 'relationship',
          relationTo: 'mentor-profiles',
          admin: {
            width: '50%',
          },
        },
        {
          name: 'status',
          type: 'select',
          required: true,
          defaultValue: 'present',
          options: [
            { label: 'Present', value: 'present' },
            { label: 'Absent', value: 'absent' },
            { label: 'Late', value: 'late' },
            { label: 'Excused', value: 'excused' },
          ],
          admin: {
            width: '50%',
            position: 'sidebar',
            description: 'Displayed as colored badges in attendance dashboards.',
          },
        },
      ],
    },
    {
      name: 'remarks',
      type: 'textarea',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'flags',
      type: 'array',
      labels: {
        singular: 'Flag',
        plural: 'Flags',
      },
      fields: [
        {
          name: 'type',
          type: 'select',
          options: [
            { label: 'Follow-up Required', value: 'follow-up' },
            { label: 'Guardian Notified', value: 'guardian-notified' },
            { label: 'Escalated', value: 'escalated' },
          ],
          admin: {
            width: '40%',
          },
        },
        {
          name: 'note',
          type: 'textarea',
          admin: {
            width: '60%',
          },
        },
      ],
    },
  ],
}

