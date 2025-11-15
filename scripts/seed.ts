import 'dotenv/config'
import payload from 'payload'
import config from '../src/payload.config'

type SeedStepName =
  | 'globals'
  | 'core'
  | 'people'
  | 'operations'
  | 'finance'
  | 'engagement'
  | 'analytics'

interface SeedContext {
  globalsSeeded?: boolean
  coreSeeded?: boolean
  peopleSeeded?: boolean
  operationsSeeded?: boolean
  financeSeeded?: boolean
  engagementSeeded?: boolean
  analyticsSeeded?: boolean

  institute?: any
  branch?: any
  batch?: any
  track?: any
  module?: any
  classGroup?: any
  subject?: any
  classSession?: any

  mentorRole?: any
  admissionsRole?: any
  superAdmin?: any
  staffUser?: any
  staffProfile?: any
  mentorUser?: any
  mentorProfile?: any
  studentUser?: any
  studentProfile?: any
  guardianProfile?: any

  enrollment?: any
  invoice?: any
}

type SeedStep = (ctx: SeedContext) => Promise<void>

const stepOrder: SeedStepName[] = [
  'globals',
  'core',
  'people',
  'operations',
  'finance',
  'engagement',
  'analytics',
]

const ensureDocument = async ({
  collection,
  data,
  where,
}: {
  collection: string
  data: Record<string, any>
  where: Record<string, any>
}): Promise<any> => {
  let existing: any
  try {
    existing = (await payload.find({
      collection: collection as any,
      limit: 1,
      overrideAccess: true,
      where,
    })) as any
  } catch (error) {
    console.warn(`⚠️  Failed to query ${collection} before seeding. Proceeding to create.`, error)
    existing = { totalDocs: 0 }
  }

  if (existing.totalDocs > 0) {
    return existing.docs[0]
  }

  try {
    return (await payload.create({
      collection: collection as any,
      data,
      overrideAccess: true,
    })) as any
  } catch (error: any) {
    const duplicate =
      error?.message?.toLowerCase().includes('already') ||
      error?.message?.toLowerCase().includes('duplicate') ||
      error?.data?.errors?.some((err: any) =>
        typeof err?.message === 'string' ? err.message.toLowerCase().includes('already') : false,
      )

    if (duplicate) {
      const retry = (await payload.find({
        collection: collection as any,
        limit: 1,
        overrideAccess: true,
        where,
      })) as any

      if (retry.total > 0) {
        console.warn(`⚠️  Duplicate detected for ${collection}; using existing document.`)
        return retry.docs[0]
      }
    }

    throw error
  }
}

const seedGlobals: SeedStep = async (ctx) => {
  if (ctx.globalsSeeded) return

  await payload.updateGlobal({
    slug: 'branding',
    overrideAccess: true,
    upsert: true,
    data: {
      siteTitle: 'Codehub Student Hub',
      tagline: 'Empower every coder.',
      primaryColor: '#0E5CAD',
      secondaryColor: '#FDBA4D',
      welcomeMessage: 'Monitor cohorts, curriculum, and operations in one place.',
    },
  } as any)

  await payload.updateGlobal({
    slug: 'portal-settings',
    overrideAccess: true,
    upsert: true,
    data: {
      allowGuardianAccess: true,
      allowStudentSelfService: true,
      defaultLocale: 'en-US',
      communicationChannels: ['email', 'push'],
      defaultWidgets: ['attendance-summary', 'upcoming-events', 'announcements'],
      dashboardMessage: 'Here is your daily snapshot across Codehub.',
    },
  } as any)

  await payload.updateGlobal({
    slug: 'report-templates',
    overrideAccess: true,
    upsert: true,
    data: {
      templates: [
        {
          name: 'Weekly Attendance Overview',
          type: 'attendance',
          layout: {
            charts: [
              { type: 'line', metric: 'attendanceRate', period: 'week' },
              { type: 'bar', metric: 'absencesByClassGroup' },
            ],
            table: { columns: ['student', 'sessionsAttended', 'sessionsMissed'] },
          },
          defaultFilters: {
            timeframe: 'last_7_days',
          },
        },
      ],
    },
  } as any)

  ctx.globalsSeeded = true
}

const seedCore: SeedStep = async (ctx) => {
  if (ctx.coreSeeded) return

  await seedGlobals(ctx)

  ctx.institute = await ensureDocument({
    collection: 'institutes',
    data: {
      name: 'Codehub Academy',
      code: 'CODEHUB',
      description: 'Flagship institute for full-stack and data programs.',
      branding: {
        primaryColor: '#0E5CAD',
        secondaryColor: '#FDBA4D',
      },
      timezone: 'Asia/Kolkata',
      policies: [{ title: 'Attendance Policy', details: 'Minimum 85% attendance required.' }],
    },
    where: { code: { equals: 'CODEHUB' } },
  })

  ctx.branch = await ensureDocument({
    collection: 'branches',
    data: {
      institute: ctx.institute.id,
      name: 'Bengaluru Hybrid',
      code: 'BLR-HQ',
      description: 'Hybrid hub for on-site and remote learners.',
      timezone: 'Asia/Kolkata',
      isPrimary: true,
      address: {
        line1: '123 Innovation Park',
        city: 'Bengaluru',
        state: 'KA',
        postalCode: '560001',
        country: 'India',
      },
    },
    where: { code: { equals: 'BLR-HQ' } },
  })

  ctx.batch = await ensureDocument({
    collection: 'batches',
    data: {
      institute: ctx.institute.id,
      name: 'Full Stack February 2025',
      startDate: '2025-02-03',
      endDate: '2025-07-25',
      isActive: true,
      capacity: 40,
      notes: 'Hybrid cohort with weekend workshops.',
    },
    where: { name: { equals: 'Full Stack February 2025' } },
  })

  ctx.track = await ensureDocument({
    collection: 'tracks',
    data: {
      institute: ctx.institute.id,
      name: 'Full Stack Web Development',
      code: 'FS-WEB',
      level: 'professional',
      mode: 'full-time',
      durationWeeks: 24,
      summary: 'Modern JavaScript stack covering frontend, backend, and DevOps basics.',
      outcomes: [
        { description: 'Build production-ready web applications.' },
        { description: 'Deploy services using CI/CD pipelines.' },
      ],
    },
    where: { code: { equals: 'FS-WEB' } },
  })

  ctx.module = await ensureDocument({
    collection: 'modules',
    data: {
      track: ctx.track.id,
      name: 'Module 1: JavaScript Foundations',
      sequence: 1,
      durationWeeks: 4,
      objectives: [
        { description: 'Master modern JavaScript syntax.' },
        { description: 'Understand asynchronous programming.' },
      ],
      deliverables: [
        { title: 'JavaScript Fundamentals Project', description: 'Build a CLI utility.' },
      ],
    },
    where: {
      and: [
        { track: { equals: ctx.track.id } },
        { name: { equals: 'Module 1: JavaScript Foundations' } },
      ],
    },
  })

  ctx.classGroup = await ensureDocument({
    collection: 'class-groups',
    data: {
      name: 'FS-25A',
      track: ctx.track.id,
      batch: ctx.batch.id,
      branch: ctx.branch.id,
      mode: 'hybrid',
      startDate: '2025-02-03',
      endDate: '2025-07-25',
      capacity: 20,
      schedule: [
        { dayOfWeek: 'monday', startTime: '09:30', endTime: '11:30', location: 'Lab 1' },
        { dayOfWeek: 'thursday', startTime: '19:00', endTime: '21:00', location: 'Virtual' },
      ],
    },
    where: { name: { equals: 'FS-25A' } },
  })

  ctx.subject = await ensureDocument({
    collection: 'subjects',
    data: {
      track: ctx.track.id,
      name: 'JavaScript Fundamentals',
      code: 'JSF101',
      category: 'core',
      modules: ctx.module ? [ctx.module.id] : [],
      description: 'Variables, functions, async patterns, and tooling.',
    },
    where: { code: { equals: 'JSF101' } },
  })

  ctx.classSession = await ensureDocument({
    collection: 'class-sessions',
    data: {
      title: 'Kickoff Workshop',
      classGroup: ctx.classGroup.id,
      module: ctx.module?.id,
      subject: ctx.subject.id,
      date: '2025-02-03',
      startTime: '09:30',
      endTime: '11:30',
      location: 'Lab 1',
      status: 'scheduled',
    },
    where: { title: { equals: 'Kickoff Workshop' } },
  })

  ctx.coreSeeded = true
}

const seedPeople: SeedStep = async (ctx) => {
  if (ctx.peopleSeeded) return

  await seedCore(ctx)

  ctx.superAdmin = await ensureDocument({
    collection: 'users',
    data: {
      email: 'admin@codehub.school',
      password: 'Admin123!',
      firstName: 'System',
      lastName: 'Admin',
      systemRole: 'superAdmin',
      isActive: true,
    },
    where: { email: { equals: 'admin@codehub.school' } },
  })

  ctx.mentorRole = await ensureDocument({
    collection: 'roles',
    data: {
      name: 'Lead Mentor',
      slug: 'mentor-lead',
      description: 'Mentor responsible for coordinating a track.',
    },
    where: { slug: { equals: 'mentor-lead' } },
  })

  ctx.admissionsRole = await ensureDocument({
    collection: 'roles',
    data: {
      name: 'Admissions Counselor',
      slug: 'admissions-counselor',
      description: 'Handles lead intake and enrollment approvals.',
    },
    where: { slug: { equals: 'admissions-counselor' } },
  })

  ctx.staffUser = await ensureDocument({
    collection: 'users',
    data: {
      email: 'staff@codehub.school',
      password: 'Staff123!',
      firstName: 'Asha',
      lastName: 'Kumar',
      systemRole: 'staff',
      roles: ctx.admissionsRole ? [ctx.admissionsRole.id] : [],
      institutes: [ctx.institute.id],
      branches: [ctx.branch.id],
      isActive: true,
    },
    where: { email: { equals: 'staff@codehub.school' } },
  })

  ctx.staffProfile = await ensureDocument({
    collection: 'staff-profiles',
    data: {
      user: ctx.staffUser.id,
      institute: ctx.institute.id,
      branch: ctx.branch.id,
      title: 'Admissions Lead',
      department: 'Admissions',
      joinedOn: '2023-08-01',
    },
    where: { user: { equals: ctx.staffUser.id } },
  })

  ctx.mentorUser = await ensureDocument({
    collection: 'users',
    data: {
      email: 'mentor@codehub.school',
      password: 'Mentor123!',
      firstName: 'Neha',
      lastName: 'Singh',
      systemRole: 'mentor',
      roles: ctx.mentorRole ? [ctx.mentorRole.id] : [],
      institutes: [ctx.institute.id],
      branches: [ctx.branch.id],
      batches: [ctx.batch.id],
      isActive: true,
    },
    where: { email: { equals: 'mentor@codehub.school' } },
  })

  ctx.mentorProfile = await ensureDocument({
    collection: 'mentor-profiles',
    data: {
      user: ctx.mentorUser.id,
      primaryInstitute: ctx.institute.id,
      primaryBranch: ctx.branch.id,
      bio: 'Senior mentor with 8+ years in full-stack development.',
      experienceYears: 8,
      expertise: [{ label: 'Node.js' }, { label: 'React' }],
      availability: {
        preferredModes: ['hybrid', 'online'],
        weeklyHours: 20,
      },
    },
    where: { user: { equals: ctx.mentorUser.id } },
  })

  ctx.studentUser = await ensureDocument({
    collection: 'users',
    data: {
      email: 'student@codehub.school',
      password: 'Student123!',
      firstName: 'Arjun',
      lastName: 'Mehta',
      systemRole: 'student',
      institutes: [ctx.institute.id],
      branches: [ctx.branch.id],
      batches: [ctx.batch.id],
      isActive: true,
    },
    where: { email: { equals: 'student@codehub.school' } },
  })

  ctx.studentProfile = await ensureDocument({
    collection: 'student-profiles',
    data: {
      user: ctx.studentUser.id,
      institute: ctx.institute.id,
      branch: ctx.branch.id,
      batch: ctx.batch.id,
      status: 'enrolled',
      admissionNumber: 'CH-FS-2025-001',
      enrollmentDate: '2025-02-01',
      emergencyContacts: [{ name: 'Rahul Mehta', phone: '+91-9000000000', relation: 'Father' }],
    },
    where: { admissionNumber: { equals: 'CH-FS-2025-001' } },
  })

  ctx.guardianProfile = await ensureDocument({
    collection: 'guardian-profiles',
    data: {
      primaryContactName: 'Rahul Mehta',
      relationshipToStudent: 'Father',
      phone: '+91-9000000000',
      email: 'rahul.mehta@example.com',
      students: [ctx.studentProfile.id],
    },
    where: { email: { equals: 'rahul.mehta@example.com' } },
  })

  ctx.peopleSeeded = true
}

const seedOperations: SeedStep = async (ctx) => {
  if (ctx.operationsSeeded) return

  await seedPeople(ctx)

  ctx.enrollment = await ensureDocument({
    collection: 'enrollments',
    data: {
      enrollmentNumber: 'ENR-FS-2025-001',
      student: ctx.studentProfile.id,
      batch: ctx.batch.id,
      track: ctx.track.id,
      classGroup: ctx.classGroup.id,
      status: 'active',
      joinedOn: '2025-02-03',
    },
    where: { enrollmentNumber: { equals: 'ENR-FS-2025-001' } },
  })

  await ensureDocument({
    collection: 'attendance-records',
    data: {
      date: '2025-02-03',
      classSession: ctx.classSession.id,
      student: ctx.studentProfile.id,
      mentor: ctx.mentorProfile.id,
      status: 'present',
      remarks: 'Arrived early and assisted peers.',
    },
    where: {
      and: [
        { classSession: { equals: ctx.classSession.id } },
        { student: { equals: ctx.studentProfile.id } },
        { date: { equals: '2025-02-03' } },
      ],
    },
  })

  await ensureDocument({
    collection: 'leave-requests',
    data: {
      requesterType: 'student',
      student: ctx.studentProfile.id,
      subject: 'Leave request for medical appointment',
      reason: 'Medical appointment on 10 Feb.',
      startDate: '2025-02-10',
      endDate: '2025-02-10',
      status: 'approved',
      approvals: [
        {
          reviewer: ctx.staffProfile.id,
          status: 'approved',
          comment: 'Approved - inform mentor.',
          timestamp: '2025-02-05',
        },
      ],
    },
    where: { subject: { equals: 'Leave request for medical appointment' } },
  })

  ctx.operationsSeeded = true
}

const seedFinance: SeedStep = async (ctx) => {
  if (ctx.financeSeeded) return

  await seedOperations(ctx)

  const feeStructure = await ensureDocument({
    collection: 'fee-structures',
    data: {
      institute: ctx.institute.id,
      batch: ctx.batch.id,
      track: ctx.track.id,
      name: 'Full Stack Tuition Plan',
      code: 'FS-TUITION-2025',
      currency: 'INR',
      components: [
        { label: 'Tuition', amount: 80000, frequency: 'one-time', dueOffsetDays: 0 },
        { label: 'Materials', amount: 5000, frequency: 'one-time', dueOffsetDays: 7 },
      ],
      taxRate: 18,
    },
    where: { code: { equals: 'FS-TUITION-2025' } },
  })

  ctx.invoice = await ensureDocument({
    collection: 'fee-invoices',
    data: {
      invoiceNumber: 'INV-FS-2025-001',
      student: ctx.studentProfile.id,
      enrollment: ctx.enrollment.id,
      feeStructure: feeStructure.id,
      issueDate: '2025-02-03',
      dueDate: '2025-02-17',
      status: 'partial',
      lineItems: [
        { label: 'Tuition', amount: 80000 },
        { label: 'Materials', amount: 5000 },
      ],
      discounts: [{ label: 'Early Bird', amount: 5000 }],
      taxAmount: 13500,
      total: 93500,
      balance: 33500,
    },
    where: { invoiceNumber: { equals: 'INV-FS-2025-001' } },
  })

  await ensureDocument({
    collection: 'fee-payments',
    data: {
      receiptNumber: 'PAY-FS-2025-001',
      invoice: ctx.invoice.id,
      amount: 60000,
      paymentDate: '2025-02-05',
      method: 'online',
      status: 'completed',
      reference: 'PAYU-123456',
      receivedBy: ctx.staffProfile.id,
    },
    where: { receiptNumber: { equals: 'PAY-FS-2025-001' } },
  })

  await ensureDocument({
    collection: 'financial-aid',
    data: {
      name: 'Merit Scholarship',
      type: 'scholarship',
      student: ctx.studentProfile.id,
      batch: ctx.batch.id,
      amount: 10000,
      effectiveFrom: '2025-02-03',
      status: 'approved',
      conditions: 'Maintain attendance above 90%.',
    },
    where: { name: { equals: 'Merit Scholarship' } },
  })

  ctx.financeSeeded = true
}

const seedEngagement: SeedStep = async (ctx) => {
  if (ctx.engagementSeeded) return

  await seedPeople(ctx)

  const announcementBody = {
    root: {
      type: 'root',
      version: 1,
      children: [
        {
          type: 'paragraph',
          version: 1,
          children: [
            {
              type: 'text',
              version: 1,
              text: 'Orientation kicks off Monday at 9:30 AM.',
            },
          ],
        },
      ],
    },
  }

  const announcement = await ensureDocument({
    collection: 'announcements',
    data: {
      institute: ctx.institute.id,
      title: 'Welcome to the Full Stack Program',
      body: announcementBody,
      priority: 'high',
      publishAt: '2025-02-01',
      channels: ['in-app', 'email'],
      audience: {
        branches: [ctx.branch.id],
        classGroups: [ctx.classGroup.id],
        roles: ctx.mentorRole ? [ctx.mentorRole.id] : [],
      },
    },
    where: { title: { equals: 'Welcome to the Full Stack Program' } },
  })

  const eventDescription = {
    root: {
      type: 'root',
      version: 1,
      children: [
        {
          type: 'paragraph',
          version: 1,
          children: [
            {
              type: 'text',
              version: 1,
              text: 'Join the career team for resume reviews.',
            },
          ],
        },
      ],
    },
  }

  const event = await ensureDocument({
    collection: 'events',
    data: {
      institute: ctx.institute.id,
      name: 'Career Prep Workshop',
      description: eventDescription,
      startDateTime: '2025-03-15T10:00:00',
      endDateTime: '2025-03-15T13:00:00',
      location: 'Auditorium / Zoom',
      isMandatory: false,
      audience: {
        branches: [ctx.branch.id],
        classGroups: [ctx.classGroup.id],
      },
      rsvp: {
        required: true,
        maxAttendees: 50,
        deadline: '2025-03-10',
      },
    },
    where: { name: { equals: 'Career Prep Workshop' } },
  })

  await ensureDocument({
    collection: 'notifications',
    data: {
      title: 'Orientation Reminder',
      message: 'Orientation starts tomorrow at 9:30 AM. Please be punctual!',
      channels: ['push', 'in-app'],
      status: 'sent',
      sentAt: '2025-02-02',
      announcement: announcement.id,
      recipients: [ctx.studentUser.id, ctx.mentorUser.id],
    },
    where: { title: { equals: 'Orientation Reminder' } },
  })

  await ensureDocument({
    collection: 'tickets',
    data: {
      subject: 'Unable to access LMS',
      description: 'Student cannot log in to the learning portal.',
      priority: 'high',
      status: 'in-progress',
      requester: {
        student: ctx.studentProfile.id,
      },
      assignedTo: ctx.staffProfile.id,
      comments: [
        {
          author: ctx.staffUser.id,
          message: 'Reset password and notified student.',
          createdAt: '2025-02-04',
        },
      ],
    },
    where: { subject: { equals: 'Unable to access LMS' } },
  })

  ctx.engagementSeeded = true
}

const seedAnalytics: SeedStep = async (ctx) => {
  if (ctx.analyticsSeeded) return

  await seedOperations(ctx)

  await ensureDocument({
    collection: 'metrics-snapshots',
    data: {
      institute: ctx.institute.id,
      classGroup: ctx.classGroup.id,
      type: 'attendance',
      snapshotDate: '2025-02-07',
      data: {
        attendanceRate: 0.92,
        absences: 3,
        lateArrivals: 1,
      },
    },
    where: {
      and: [
        { type: { equals: 'attendance' } },
        { snapshotDate: { equals: '2025-02-07' } },
        { classGroup: { equals: ctx.classGroup.id } },
      ],
    },
  })

  await ensureDocument({
    collection: 'activity-logs',
    data: {
      action: 'Created enrollment',
      module: 'enrollment',
      actor: ctx.staffUser.id,
      institute: ctx.institute.id,
      targetCollection: 'enrollments',
      targetId: ctx.enrollment.id,
      details: {
        enrollmentNumber: ctx.enrollment.enrollmentNumber,
        batch: ctx.batch.name,
      },
    },
    where: {
      and: [
        { action: { equals: 'Created enrollment' } },
        { targetId: { equals: ctx.enrollment.id } },
      ],
    },
  })

  ctx.analyticsSeeded = true
}

const stepsMap: Record<SeedStepName, SeedStep> = {
  globals: seedGlobals,
  core: seedCore,
  people: seedPeople,
  operations: seedOperations,
  finance: seedFinance,
  engagement: seedEngagement,
  analytics: seedAnalytics,
}

const run = async () => {
  await payload.init({ config })

  const ctx: SeedContext = {}
  const args = process.argv.slice(2).map((arg) => arg.toLowerCase())

  let stepsToRun = stepOrder

  if (args.length > 0) {
    const filtered = stepOrder.filter((step) => args.includes(step))

    if (filtered.length === 0) {
      console.warn('⚠️  No matching seed steps provided. Running all steps instead.')
    } else {
      stepsToRun = filtered
    }
  }

  for (const step of stepsToRun) {
    console.log(`→ Seeding ${step}...`)
    await stepsMap[step](ctx)
    console.log(`✓ Completed ${step}`)
  }

  console.log(`✅ Seed complete for steps: ${stepsToRun.join(', ')}`)
  process.exit(0)
}

run().catch((error) => {
  console.error('❌ Failed to seed data:', error)
  if (error?.data) {
    console.error('Details:', JSON.stringify(error.data, null, 2))
  }
  process.exit(1)
})

