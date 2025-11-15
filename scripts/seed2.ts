import 'dotenv/config'
import payload from 'payload'
import config from '../src/payload.config'

type WhereFilter = Record<string, any>

type CollectionSlug =
  | 'activity-logs'
  | 'metrics-snapshots'
  | 'tickets'
  | 'notifications'
  | 'events'
  | 'announcements'
  | 'financial-aid'
  | 'fee-payments'
  | 'fee-invoices'
  | 'fee-structures'
  | 'leave-requests'
  | 'attendance-records'
  | 'enrollments'
  | 'class-sessions'
  | 'subjects'
  | 'class-groups'
  | 'modules'
  | 'tracks'
  | 'batches'
  | 'guardian-profiles'
  | 'student-profiles'
  | 'mentor-profiles'
  | 'staff-profiles'
  | 'roles'
  | 'users'
  | 'branches'
  | 'institutes'
  | 'media'

const deletionOrder: CollectionSlug[] = [
  'activity-logs',
  'metrics-snapshots',
  'tickets',
  'notifications',
  'events',
  'announcements',
  'financial-aid',
  'fee-payments',
  'fee-invoices',
  'fee-structures',
  'leave-requests',
  'attendance-records',
  'enrollments',
  'class-sessions',
  'subjects',
  'class-groups',
  'modules',
  'tracks',
  'batches',
  'guardian-profiles',
  'student-profiles',
  'mentor-profiles',
  'staff-profiles',
  'roles',
  'users',
  'branches',
  'institutes',
  'media',
]

const resetCollection = async (slug: CollectionSlug) => {
  try {
    const existing = await payload.find({
      collection: slug as any,
      limit: 1,
      overrideAccess: true,
    })

    if (!existing?.totalDocs || existing.totalDocs === 0) {
      return
    }

    await payload.delete({
      collection: slug as any,
      where: {
        id: {
          exists: true,
        },
      } satisfies WhereFilter,
      overrideAccess: true,
    })

    console.log(`🧹 Cleared ${existing.totalDocs} records from ${slug}`)
  } catch (error) {
    console.warn(`⚠️  Could not reset ${slug}. Continuing.`, error)
  }
}

const lexicalParagraph = (text: string) => [
  {
    type: 'paragraph',
    children: [
      {
        text,
      },
    ],
  },
]

const seed = async () => {
  await payload.init({ config })

  console.log('🚀 Starting fresh seed with comprehensive mock data...')

  for (const slug of deletionOrder) {
    await resetCollection(slug)
  }

  console.log('📄 Updating globals...')
  await payload.updateGlobal({
    slug: 'branding',
    overrideAccess: true,
    upsert: true,
    data: {
      siteTitle: 'Codehub Student Hub',
      tagline: 'Empower every coder with clarity.',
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
      communicationChannels: ['email', 'push', 'in-app'],
      defaultWidgets: ['attendance-summary', 'upcoming-events', 'announcements', 'finance-overview'],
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
        {
          name: 'Finance Collections Summary',
          type: 'finance',
          layout: {
            charts: [
              { type: 'donut', metric: 'collectionStatus' },
            ],
            table: { columns: ['invoiceNumber', 'status', 'balance'] },
          },
          defaultFilters: {
            timeframe: 'current_quarter',
          },
        },
      ],
    },
  } as any)

  console.log('🏫 Creating institute and structure...')

  const institute = await payload.create({
    collection: 'institutes' as any,
    overrideAccess: true,
    data: {
      name: 'Codehub Academy',
      code: 'CH-ACAD',
      description: 'Flagship institute for full-stack and data programs.',
      branding: {
        primaryColor: '#123D82',
        secondaryColor: '#FDBA4D',
      },
      phone: '+91-9999999999',
      email: 'info@codehub.academy',
      address: {
        line1: '123 Innovation Park',
        line2: 'Koramangala',
        city: 'Bengaluru',
        state: 'KA',
        postalCode: '560034',
        country: 'India',
      },
      timezone: 'Asia/Kolkata',
      policies: [
        { title: 'Attendance Policy', details: 'Minimum 85% attendance required.' },
        { title: 'Academic Integrity', details: 'Zero tolerance for plagiarism.' },
      ],
    },
  })

  const branch = await payload.create({
    collection: 'branches' as any,
    overrideAccess: true,
    data: {
      institute: institute.id,
      name: 'Bengaluru Hybrid Campus',
      code: 'BLR-HQ',
      description: 'Hybrid hub for on-site and remote learners.',
      timezone: 'Asia/Kolkata',
      isPrimary: true,
      address: {
        line1: '456 Startup Street',
        line2: 'HSR Sector 2',
        city: 'Bengaluru',
        state: 'KA',
        postalCode: '560102',
        country: 'India',
      },
      location: {
        type: 'Point',
        coordinates: [77.6413, 12.9121],
      },
      notes: [
        {
          title: 'Parking',
          body: 'Limited parking available. Encourage public transport.',
        },
      ],
    },
  })

  const batch = await payload.create({
    collection: 'batches' as any,
    overrideAccess: true,
    data: {
      institute: institute.id,
      name: 'Full Stack February 2025',
      startDate: '2025-02-03',
      endDate: '2025-07-25',
      isActive: true,
      capacity: 40,
      notes: 'Hybrid cohort with weekend workshops.',
    },
  })

  const track = await payload.create({
    collection: 'tracks' as any,
    overrideAccess: true,
    data: {
      institute: institute.id,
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
      resources: [
        {
          title: 'Program Handbook',
          link: 'https://cdn.codehub.school/program-handbook.pdf',
        },
      ],
    },
  })

  const module = await payload.create({
    collection: 'modules' as any,
    overrideAccess: true,
    data: {
      track: track.id,
      name: 'Module 1: JavaScript Foundations',
      sequence: 1,
      durationWeeks: 4,
      objectives: [
        { description: 'Master modern JavaScript syntax.' },
        { description: 'Understand asynchronous programming.' },
      ],
      deliverables: [
        { title: 'CLI Utility', description: 'Build a CLI that consumes a public API.' },
      ],
      resources: [
        { label: 'MDN JavaScript Guide', link: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide' },
      ],
    },
  })

  console.log('👥 Creating roles and users...')

  const mentorRole = await payload.create({
    collection: 'roles' as any,
    overrideAccess: true,
    data: {
      name: 'Lead Mentor',
      slug: 'lead-mentor',
      institute: institute.id,
      description: 'Mentor responsible for coordinating a track.',
      permissions: {
        canGrade: true,
        canSchedule: true,
      },
    },
  })

  const admissionsRole = await payload.create({
    collection: 'roles' as any,
    overrideAccess: true,
    data: {
      name: 'Admissions Counselor',
      slug: 'admissions-counselor',
      institute: institute.id,
      description: 'Handles lead intake and enrollment approvals.',
      permissions: {
        canManageLeads: true,
        canApproveEnrollments: true,
      },
    },
  })

  const supportRole = await payload.create({
    collection: 'roles' as any,
    overrideAccess: true,
    data: {
      name: 'Student Support',
      slug: 'student-support',
      institute: institute.id,
      description: 'Responds to student queries and tickets.',
      permissions: {
        canManageTickets: true,
      },
    },
  })

  const superAdmin = await payload.create({
    collection: 'users' as any,
    overrideAccess: true,
    data: {
      email: 'admin@codehub.school',
      password: 'Admin123!',
      firstName: 'System',
      lastName: 'Admin',
      systemRole: 'superAdmin',
      isActive: true,
    },
  })

  const admissionsUser = await payload.create({
    collection: 'users' as any,
    overrideAccess: true,
    data: {
      email: 'staff@codehub.school',
      password: 'Staff123!',
      firstName: 'Asha',
      lastName: 'Kumar',
      systemRole: 'staff',
      roles: [admissionsRole.id],
      institutes: [institute.id],
      branches: [branch.id],
      isActive: true,
    },
  })

  const mentorUser = await payload.create({
    collection: 'users' as any,
    overrideAccess: true,
    data: {
      email: 'mentor@codehub.school',
      password: 'Mentor123!',
      firstName: 'Neha',
      lastName: 'Singh',
      systemRole: 'mentor',
      roles: [mentorRole.id],
      institutes: [institute.id],
      branches: [branch.id],
      batches: [batch.id],
      isActive: true,
    },
  })

  const guardianUser = await payload.create({
    collection: 'users' as any,
    overrideAccess: true,
    data: {
      email: 'guardian@codehub.school',
      password: 'Guardian123!',
      firstName: 'Rahul',
      lastName: 'Mehta',
      systemRole: 'guardian',
      isActive: true,
    },
  })

  const studentUser = await payload.create({
    collection: 'users' as any,
    overrideAccess: true,
    data: {
      email: 'student@codehub.school',
      password: 'Student123!',
      firstName: 'Arjun',
      lastName: 'Mehta',
      systemRole: 'student',
      institutes: [institute.id],
      branches: [branch.id],
      batches: [batch.id],
      isActive: true,
    },
  })

  const supportUser = await payload.create({
    collection: 'users' as any,
    overrideAccess: true,
    data: {
      email: 'support@codehub.school',
      password: 'Support123!',
      firstName: 'Tanvi',
      lastName: 'Gupta',
      systemRole: 'staff',
      roles: [supportRole.id],
      institutes: [institute.id],
      branches: [branch.id],
      isActive: true,
    },
  })

  console.log('🧑‍💼 Creating profiles...')

  const staffProfile = await payload.create({
    collection: 'staff-profiles' as any,
    overrideAccess: true,
    data: {
      user: admissionsUser.id,
      institute: institute.id,
      branch: branch.id,
      title: 'Admissions Lead',
      department: 'Admissions',
      joinedOn: '2023-08-01',
      notes: 'Handles cohort onboarding and guardian communication.',
    },
  })

  const mentorProfile = await payload.create({
    collection: 'mentor-profiles' as any,
    overrideAccess: true,
    data: {
      user: mentorUser.id,
      primaryInstitute: institute.id,
      primaryBranch: branch.id,
      bio: 'Senior mentor with 8+ years in full-stack development.',
      experienceYears: 8,
      expertise: [{ label: 'Node.js' }, { label: 'React' }],
      availability: {
        preferredModes: ['hybrid', 'online'],
        weeklyHours: 20,
      },
    },
  })

  const studentProfile = await payload.create({
    collection: 'student-profiles' as any,
    overrideAccess: true,
    data: {
      user: studentUser.id,
      institute: institute.id,
      branch: branch.id,
      batch: batch.id,
      status: 'enrolled',
      admissionNumber: 'CH-FS-2025-001',
      enrollmentDate: '2025-02-01',
      emergencyContacts: [
        {
          name: 'Rahul Mehta',
          phone: '+91-9000000000',
          relation: 'Father',
        },
      ],
      notes: 'Prefers evening sessions and peer programming.',
    },
  })

  const guardianProfile = await payload.create({
    collection: 'guardian-profiles' as any,
    overrideAccess: true,
    data: {
      user: guardianUser.id,
      primaryContactName: 'Rahul Mehta',
      relationshipToStudent: 'Father',
      phone: '+91-9000000000',
      email: 'rahul.mehta@example.com',
      students: [studentProfile.id],
      address: '12 Residency Road, Bengaluru, KA 560025, India',
      notes: 'Wants monthly academic updates.',
    },
  })

  console.log('📚 Creating academic structures...')

  const classGroup = await payload.create({
    collection: 'class-groups' as any,
    overrideAccess: true,
    data: {
      name: 'FS-25A',
      track: track.id,
      batch: batch.id,
      branch: branch.id,
      mode: 'hybrid',
      startDate: '2025-02-03',
      endDate: '2025-07-25',
      capacity: 20,
      mentors: [mentorProfile.id],
      students: [studentProfile.id],
      schedule: [
        {
          dayOfWeek: 'monday',
          startTime: '09:30',
          endTime: '11:30',
          location: 'Lab 1',
        },
        {
          dayOfWeek: 'thursday',
          startTime: '19:00',
          endTime: '21:00',
          location: 'Virtual',
        },
      ],
      notes: 'Thursday sessions focus on project clinics.',
    },
  })

  const subject = await payload.create({
    collection: 'subjects' as any,
    overrideAccess: true,
    data: {
      track: track.id,
      name: 'JavaScript Fundamentals',
      code: 'JSF101',
      category: 'core',
      modules: [module.id],
      mentors: [mentorProfile.id],
      description: 'Variables, functions, async patterns, and tooling.',
      resources: [
        {
          title: 'Eloquent JavaScript',
          link: 'https://eloquentjavascript.net/',
        },
      ],
    },
  })

  const classSession = await payload.create({
    collection: 'class-sessions' as any,
    overrideAccess: true,
    data: {
      title: 'Kickoff Workshop',
      classGroup: classGroup.id,
      module: module.id,
      subject: subject.id,
      mentor: mentorProfile.id,
      date: '2025-02-03',
      startTime: '09:30',
      endTime: '11:30',
      location: 'Lab 1',
      status: 'completed',
      recordingLink: 'https://videos.codehub.school/sessions/kickoff',
      notes: 'Introduced course structure and expectations.',
    },
  })

  console.log('📝 Creating enrollment and attendance records...')

  const enrollment = await payload.create({
    collection: 'enrollments' as any,
    overrideAccess: true,
    data: {
      enrollmentNumber: 'ENR-FS-2025-001',
      student: studentProfile.id,
      batch: batch.id,
      track: track.id,
      classGroup: classGroup.id,
      status: 'active',
      joinedOn: '2025-02-03',
      source: 'website',
      notes: 'Converted from January webinar campaign.',
    },
  })

  await payload.create({
    collection: 'attendance-records' as any,
    overrideAccess: true,
    data: {
      date: '2025-02-03',
      classSession: classSession.id,
      student: studentProfile.id,
      mentor: mentorProfile.id,
      status: 'present',
      remarks: 'Arrived early and assisted peers.',
      flags: [
        {
          type: 'guardian-notified',
          note: 'Shared positive feedback with guardian.',
        },
      ],
    },
  })

  await payload.create({
    collection: 'leave-requests' as any,
    overrideAccess: true,
    data: {
      requesterType: 'student',
      student: studentProfile.id,
      subject: 'Leave request for medical appointment',
      reason: 'Medical appointment on 10 Feb.',
      startDate: '2025-02-10',
      endDate: '2025-02-10',
      status: 'approved',
      approvals: [
        {
          reviewer: staffProfile.id,
          status: 'approved',
          comment: 'Approved - inform mentor.',
          timestamp: '2025-02-05',
        },
      ],
    },
  })

  console.log('💰 Creating finance data...')

  const feeStructure = await payload.create({
    collection: 'fee-structures' as any,
    overrideAccess: true,
    data: {
      institute: institute.id,
      batch: batch.id,
      track: track.id,
      name: 'Full Stack Tuition Plan',
      code: 'FS-TUITION-2025',
      currency: 'INR',
      components: [
        { label: 'Tuition', amount: 80000, frequency: 'one-time', dueOffsetDays: 0 },
        { label: 'Materials', amount: 5000, frequency: 'one-time', dueOffsetDays: 7 },
      ],
      taxRate: 18,
      notes: 'Invoice generated within 2 days of enrollment.',
    },
  })

  const invoice = await payload.create({
    collection: 'fee-invoices' as any,
    overrideAccess: true,
    data: {
      invoiceNumber: 'INV-FS-2025-001',
      student: studentProfile.id,
      enrollment: enrollment.id,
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
      notes: 'Balance due before first project milestone.',
    },
  })

  await payload.create({
    collection: 'fee-payments' as any,
    overrideAccess: true,
    data: {
      receiptNumber: 'PAY-FS-2025-001',
      invoice: invoice.id,
      amount: 60000,
      paymentDate: '2025-02-05',
      method: 'online',
      status: 'completed',
      reference: 'PAYU-123456',
      receivedBy: staffProfile.id,
      notes: 'Initial deposit via online gateway.',
    },
  })

  await payload.create({
    collection: 'financial-aid' as any,
    overrideAccess: true,
    data: {
      name: 'Merit Scholarship',
      type: 'scholarship',
      student: studentProfile.id,
      batch: batch.id,
      amount: 10000,
      effectiveFrom: '2025-02-03',
      effectiveTo: '2025-06-30',
      status: 'approved',
      conditions: 'Maintain attendance above 90%.',
      notes: 'Award reviewed quarterly.',
    },
  })

  console.log('📣 Creating engagement data...')

  const announcement = await payload.create({
    collection: 'announcements' as any,
    overrideAccess: true,
    data: {
      institute: institute.id,
      title: 'Welcome to the Full Stack Program',
      body: lexicalParagraph('Orientation kicks off Monday at 9:30 AM.'),
      priority: 'high',
      publishAt: '2025-02-01',
      expiresAt: '2025-02-10',
      channels: ['in-app', 'email'],
      audience: {
        branches: [branch.id],
        classGroups: [classGroup.id],
        roles: [mentorRole.id],
      },
    },
  })

  const event = await payload.create({
    collection: 'events' as any,
    overrideAccess: true,
    data: {
      institute: institute.id,
      name: 'Career Prep Workshop',
      description: lexicalParagraph('Join the career team for resume reviews.'),
      startDateTime: '2025-03-15T10:00:00',
      endDateTime: '2025-03-15T13:00:00',
      location: 'Auditorium / Zoom',
      isMandatory: false,
      audience: {
        branches: [branch.id],
        classGroups: [classGroup.id],
        roles: [supportRole.id],
      },
      rsvp: {
        required: true,
        maxAttendees: 50,
        deadline: '2025-03-10',
      },
    },
  })

  await payload.create({
    collection: 'notifications' as any,
    overrideAccess: true,
    data: {
      title: 'Orientation Reminder',
      message: 'Orientation starts tomorrow at 9:30 AM. Please be punctual!',
      channels: ['push', 'in-app'],
      status: 'sent',
      sentAt: '2025-02-02',
      announcement: announcement.id,
      event: event.id,
      recipients: [studentUser.id, mentorUser.id, supportUser.id],
      payload: {
        cta: {
          label: 'View Agenda',
          link: 'https://portal.codehub.school/orientation',
        },
      },
    },
  })

  await payload.create({
    collection: 'tickets' as any,
    overrideAccess: true,
    data: {
      subject: 'Unable to access LMS',
      description: 'Student cannot log in to the learning portal.',
      priority: 'high',
      status: 'in-progress',
      requester: {
        user: studentUser.id,
        guardian: guardianProfile.id,
        student: studentProfile.id,
      },
      assignedTo: staffProfile.id,
      comments: [
        {
          author: supportUser.id,
          message: 'Reset password and notified student.',
          createdAt: '2025-02-04',
        },
      ],
    },
  })

  console.log('📊 Creating analytics data...')

  await payload.create({
    collection: 'metrics-snapshots' as any,
    overrideAccess: true,
    data: {
      institute: institute.id,
      branch: branch.id,
      classGroup: classGroup.id,
      type: 'attendance',
      snapshotDate: '2025-02-07',
      data: {
        attendanceRate: 0.92,
        absences: 3,
        lateArrivals: 1,
      },
      notes: 'Week 1 attendance is above target.',
    },
  })

  await payload.create({
    collection: 'activity-logs' as any,
    overrideAccess: true,
    data: {
      action: 'Created enrollment',
      module: 'enrollment',
      actor: admissionsUser.id,
      institute: institute.id,
      targetCollection: 'enrollments',
      targetId: enrollment.id,
      details: {
        enrollmentNumber: enrollment.enrollmentNumber,
        batch: batch.name,
      },
    },
  })

  console.log('✅ Seed data created successfully.')
  process.exit(0)
}

seed().catch((error) => {
  console.error('❌ Failed to seed data:', error)
  if (error?.data) {
    console.error('Details:', JSON.stringify(error.data, null, 2))
  }
  process.exit(1)
})
