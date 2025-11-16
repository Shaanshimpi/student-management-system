import type { CollectionConfig } from 'payload'

// Check if a string looks like an ID/admission number (e.g., "CH-DA-2025-0072", "CH-FU-2025-0073")
const looksLikeId = (str: string | null | undefined): boolean => {
  if (!str || typeof str !== 'string') return false
  // Pattern: starts with 2-3 letters, dash, 2-3 letters, dash, 4 digits, dash, 4+ digits
  // Or pattern: starts with letters and numbers in ID-like format
  const idPattern = /^[A-Z]{2,3}-[A-Z]{2,3}-\d{4}-\d{3,}$/i
  return idPattern.test(str.trim())
}

const deriveNameFromUser = (input: unknown): string | undefined => {
  if (!input || typeof input !== 'object') return undefined

  const maybeDoc =
    'value' in (input as Record<string, unknown>) &&
    typeof (input as Record<string, unknown>).value === 'object'
      ? ((input as Record<string, any>).value as Record<string, any>)
      : (input as Record<string, any>)

  if (!maybeDoc) return undefined

  // First priority: displayName (if it's not an email)
  const displayName =
    typeof maybeDoc.displayName === 'string' && maybeDoc.displayName.trim()
      ? maybeDoc.displayName.trim()
      : undefined

  if (displayName && !displayName.includes('@')) {
    return displayName
  }

  // Second priority: firstName + lastName
  const fullName = `${maybeDoc.firstName ?? ''} ${maybeDoc.lastName ?? ''}`.trim()
  if (fullName) {
    return fullName
  }

  // Last resort: email (but we'll filter this out in the hooks)
  if (typeof maybeDoc.email === 'string' && maybeDoc.email.trim()) {
    return maybeDoc.email.trim()
  }

  return undefined
}

const extractUserId = (input: unknown): string | undefined => {
  if (!input) return undefined
  if (typeof input === 'string') return input
  if (typeof input !== 'object') return undefined

  const record = input as Record<string, any>

  if (typeof record.id === 'string') return record.id
  if (typeof record.value === 'string') return record.value
  if (record.value && typeof record.value === 'object' && typeof record.value.id === 'string') {
    return record.value.id
  }
  if (typeof record._id === 'string') return record._id

  return undefined
}

const resolveDisplayName = async ({
  userField,
  req,
}: {
  userField: unknown
  req: any
}): Promise<string | undefined> => {
  // First try to derive from the userField directly (if it's already populated)
  const derived = deriveNameFromUser(userField)
  if (derived && derived !== '') {
    return derived
  }

  // If not available, fetch the user document
  const userId = extractUserId(userField)
  if (userId && req?.payload) {
    try {
      const userDoc: any = await req.payload.findByID({
        collection: 'users',
        id: userId,
        depth: 0, // No need for depth, we just need the user fields
      })
      
      // Try to get displayName, firstName+lastName, or email
      const name = deriveNameFromUser(userDoc)
      if (name && name !== '') {
        return name
      }
    } catch {
      return undefined
    }
  }

  return undefined
}

export const StudentProfiles: CollectionConfig = {
  slug: 'student-profiles',
  admin: {
    group: 'People',
    useAsTitle: 'displayName',
    defaultColumns: ['displayName', 'institute', 'batch', 'status'],
    components: {
      beforeList: ['@/components/collection-views/StudentProfilesListBanner#StudentProfilesListBanner'],
    },
  },
  hooks: {
    beforeChange: [
      async ({ data, req, operation: _operation }) => {
        // Always recompute displayName if it looks like an ID or matches admissionNumber
        const currentDisplayName = data.displayName
        const shouldRecompute = 
          !currentDisplayName || 
          currentDisplayName === data.admissionNumber ||
          looksLikeId(currentDisplayName)
        
        if (shouldRecompute) {
          const computed = await resolveDisplayName({ userField: data.user, req })
          if (computed && computed.trim() !== '' && !computed.includes('@')) {
            // Use computed name if it's a real name (not email)
            data.displayName = computed.trim()
          } else if (data.admissionNumber && !looksLikeId(computed)) {
            // Only fallback to admissionNumber if computed is not a valid name
            // But don't use it if it also looks like an ID
            data.displayName = data.admissionNumber
          }
        }
        return data
      },
    ],
    afterRead: [
      async ({ doc, req }) => {
        // Always recompute displayName if it looks like an ID or matches admissionNumber
        const currentDisplayName = doc.displayName
        const shouldRecompute = 
          !currentDisplayName || 
          currentDisplayName === doc.admissionNumber ||
          looksLikeId(currentDisplayName)
        
        if (shouldRecompute) {
          const computed = await resolveDisplayName({ userField: doc.user, req })
          if (computed && computed.trim() !== '' && !computed.includes('@')) {
            // Use computed name if it's a real name (not email)
            doc.displayName = computed.trim()
          } else if (doc.admissionNumber && !looksLikeId(computed)) {
            // Only fallback to admissionNumber if computed is not a valid name
            // But don't use it if it also looks like an ID
            doc.displayName = doc.admissionNumber
          }
        }
        return doc
      },
    ],
  },
  access: {
    read: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: 'enrollments',
      type: 'join',
      on: 'student',
      collection: 'enrollments',
    },
    {
      name: 'attendanceRecords',
      type: 'join',
      on: 'student',
      collection: 'attendance-records',
    },
    {
      name: 'displayName',
      type: 'text',
      admin: {
        readOnly: true,
        width: '50%',
        description: 'Auto-generated from the linked user profile for use in relationship labels.',
      },
      hooks: {
        beforeValidate: [
          async ({ value, data, originalDoc, req }) => {
            const userField = data?.user ?? originalDoc?.user
            const computed = await resolveDisplayName({ userField, req })
            
            // Prioritize computed name from user (if it's a real name, not email)
            if (computed && computed.trim() !== '' && !computed.includes('@')) {
              return computed.trim()
            }
            
            // Use existing value only if it doesn't look like an ID
            const existingValue = value ?? originalDoc?.displayName
            if (existingValue && !looksLikeId(existingValue) && 
                existingValue !== (data?.admissionNumber ?? originalDoc?.admissionNumber)) {
              return existingValue
            }
            
            // Only fallback to admissionNumber if no name is available and it doesn't look like an ID
            const admissionNumber = data?.admissionNumber ?? originalDoc?.admissionNumber
            if (admissionNumber && !looksLikeId(computed)) {
              return admissionNumber
            }
            
            return null
          },
        ],
      },
    },
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      unique: true,
      admin: {
        description: 'Optional link if the student has a portal account.',
      },
    },
    {
      name: 'institute',
      type: 'relationship',
      relationTo: 'institutes' as any,
      required: true,
    },
    {
      name: 'branch',
      type: 'relationship',
      relationTo: 'branches' as any,
    },
    {
      name: 'batch',
      type: 'relationship',
      relationTo: 'batches' as any,
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'enrolled',
      options: [
        { label: 'Prospect', value: 'prospect' },
        { label: 'Enrolled', value: 'enrolled' },
        { label: 'On Hold', value: 'on-hold' },
        { label: 'Graduated', value: 'graduated' },
        { label: 'Dropped', value: 'dropped' },
      ],
    },
    {
      name: 'admissionNumber',
      type: 'text',
      admin: {
        description: 'Unique identifier for internal records.',
      },
    },
    {
      name: 'enrollmentDate',
      type: 'date',
    },
    {
      name: 'emergencyContacts',
      type: 'array',
      labels: {
        singular: 'Emergency Contact',
        plural: 'Emergency Contacts',
      },
      fields: [
        {
          name: 'name',
          type: 'text',
        },
        {
          name: 'phone',
          type: 'text',
        },
        {
          name: 'relation',
          type: 'text',
        },
      ],
    },
    {
      name: 'documents',
      type: 'array',
      admin: {
        description: 'Upload key documents such as IDs, certificates, agreements.',
      },
      fields: [
        {
          name: 'file',
          type: 'upload',
          relationTo: 'media' as any,
        },
        {
          name: 'label',
          type: 'text',
        },
      ],
    },
    {
      name: 'notes',
      type: 'textarea',
    },
  ],
}

