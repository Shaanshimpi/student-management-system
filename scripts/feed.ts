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

  institutes?: any[]
  branches?: any[]
  batches?: any[]
  tracks?: any[]
  modules?: any[]
  classGroups?: any[]
  subjects?: any[]
  classSessions?: any[]

  mentorRole?: any
  admissionsRole?: any
  superAdmin?: any[]
  staffUsers?: any[]
  staffProfiles?: any[]
  mentorUsers?: any[]
  mentorProfiles?: any[]
  studentUsers?: any[]
  studentProfiles?: any[]
  guardianProfiles?: any[]

  enrollments?: any[]
  invoices?: any[]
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

const processBatch = async <T>(
  items: T[],
  processor: (item: T, index: number) => Promise<any>,
  batchSize: number = 10,
  label: string = 'items',
): Promise<any[]> => {
  const results: any[] = []
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize)
    console.log(`  Processing ${label} batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(items.length / batchSize)} (${batch.length} items)...`)
    const batchResults = await Promise.all(
      batch.map((item, idx) => processor(item, i + idx)),
    )
    results.push(...batchResults)
  }
  return results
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
        {
          name: 'Monthly Performance Report',
          type: 'academic',
          layout: {
            charts: [
              { type: 'bar', metric: 'gradeDistribution' },
              { type: 'line', metric: 'progressRate', period: 'month' },
            ],
            table: { columns: ['student', 'averageGrade', 'assignmentsCompleted'] },
          },
          defaultFilters: {
            timeframe: 'current_month',
          },
        },
        {
          name: 'Finance Collections Summary',
          type: 'finance',
          layout: {
            charts: [
              { type: 'donut', metric: 'collectionStatus' },
              { type: 'bar', metric: 'outstandingAmounts' },
            ],
            table: { columns: ['invoiceNumber', 'status', 'balance'] },
          },
          defaultFilters: {
            timeframe: 'current_quarter',
          },
        },
        {
          name: 'Placement Success Dashboard',
          type: 'placement',
          layout: {
            charts: [
              { type: 'line', metric: 'placementRate', period: 'month' },
              { type: 'bar', metric: 'companiesVisited' },
            ],
            table: { columns: ['student', 'placementStatus', 'offersReceived'] },
          },
          defaultFilters: {
            timeframe: 'last_30_days',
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

  const institutesData = [
    {
      name: 'Codehub Academy',
      code: 'CH-ACAD',
      description: 'Flagship institute for full-stack and data programs.',
      branding: {
        primaryColor: '#0E5CAD',
        secondaryColor: '#FDBA4D',
      },
      timezone: 'Asia/Kolkata',
      policies: [{ title: 'Attendance Policy', details: 'Minimum 85% attendance required.' }],
    },
    {
      name: 'TechBridge Institute',
      code: 'TBI',
      description: 'Advanced technology training and career development programs.',
      branding: {
        primaryColor: '#1E40AF',
        secondaryColor: '#F59E0B',
      },
      timezone: 'Asia/Kolkata',
      policies: [{ title: 'Attendance Policy', details: 'Minimum 80% attendance required.' }],
    },
    {
      name: 'Digital Futures Academy',
      code: 'DFA',
      description: 'Cutting-edge programs in AI, ML, and cloud computing.',
      branding: {
        primaryColor: '#7C3AED',
        secondaryColor: '#10B981',
      },
      timezone: 'Asia/Kolkata',
      policies: [{ title: 'Attendance Policy', details: 'Minimum 90% attendance required.' }],
    },
  ]

  const branchesData = [
    [
      {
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
      {
        name: 'Mumbai Campus',
        code: 'MUM-CAMP',
        description: 'Full-time on-campus programs.',
        timezone: 'Asia/Kolkata',
        isPrimary: false,
        address: {
          line1: '456 Tech Street',
          city: 'Mumbai',
          state: 'MH',
          postalCode: '400001',
          country: 'India',
        },
      },
    ],
    [
      {
        name: 'Delhi NCR Hub',
        code: 'DEL-HUB',
        description: 'Online and hybrid learning center.',
        timezone: 'Asia/Kolkata',
        isPrimary: true,
        address: {
          line1: '789 Knowledge Park',
          city: 'Noida',
          state: 'UP',
          postalCode: '201301',
          country: 'India',
        },
      },
    ],
    [
      {
        name: 'Pune Innovation Center',
        code: 'PUN-IC',
        description: 'Research and development focused campus.',
        timezone: 'Asia/Kolkata',
        isPrimary: true,
        address: {
          line1: '321 Startup Avenue',
          city: 'Pune',
          state: 'MH',
          postalCode: '411001',
          country: 'India',
        },
      },
      {
        name: 'Hyderabad Tech Hub',
        code: 'HYD-TH',
        description: 'Emerging technologies training center.',
        timezone: 'Asia/Kolkata',
        isPrimary: false,
        address: {
          line1: '654 Cyber Towers',
          city: 'Hyderabad',
          state: 'TS',
          postalCode: '500001',
          country: 'India',
        },
      },
    ],
  ]

  const tracksData = [
    [
      {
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
      {
        name: 'Data Science & Analytics',
        code: 'DS-ANAL',
        level: 'professional',
        mode: 'full-time',
        durationWeeks: 28,
        summary: 'Comprehensive data science program with Python and ML.',
        outcomes: [
          { description: 'Analyze complex datasets and build predictive models.' },
          { description: 'Deploy ML models to production.' },
        ],
      },
    ],
    [
      {
        name: 'Cloud Engineering',
        code: 'CLOUD-ENG',
        level: 'professional',
        mode: 'full-time',
        durationWeeks: 26,
        summary: 'AWS, Azure, and GCP cloud infrastructure and services.',
        outcomes: [
          { description: 'Design and deploy scalable cloud architectures.' },
          { description: 'Implement DevOps practices in cloud environments.' },
        ],
      },
      {
        name: 'Mobile App Development',
        code: 'MOB-APP',
        level: 'professional',
        mode: 'full-time',
        durationWeeks: 22,
        summary: 'React Native and Flutter mobile development.',
        outcomes: [
          { description: 'Build cross-platform mobile applications.' },
          { description: 'Publish apps to App Store and Play Store.' },
        ],
      },
    ],
    [
      {
        name: 'AI & Machine Learning',
        code: 'AI-ML',
        level: 'professional',
        mode: 'full-time',
        durationWeeks: 30,
        summary: 'Deep learning, neural networks, and AI applications.',
        outcomes: [
          { description: 'Build and train neural network models.' },
          { description: 'Implement AI solutions for real-world problems.' },
        ],
      },
    ],
  ]

  ctx.institutes = []
  ctx.branches = []
  ctx.batches = []
  ctx.tracks = []
  ctx.modules = []
  ctx.classGroups = []
  ctx.subjects = []
  ctx.classSessions = []

  for (let i = 0; i < institutesData.length; i++) {
    const instituteData = institutesData[i]
    const institute = await ensureDocument({
      collection: 'institutes',
      data: instituteData,
      where: { code: { equals: instituteData.code } },
    })
    ctx.institutes.push(institute)

    const instituteBranches = branchesData[i] || []
    for (const branchData of instituteBranches) {
      const branch = await ensureDocument({
        collection: 'branches',
        data: {
          ...branchData,
          institute: institute.id,
        },
        where: { code: { equals: branchData.code } },
      })
      ctx.branches.push(branch)

      const instituteTracks = tracksData[i] || []
      for (const trackData of instituteTracks) {
        const track = await ensureDocument({
          collection: 'tracks',
          data: {
            ...trackData,
            institute: institute.id,
          },
          where: { code: { equals: trackData.code } },
        })
        ctx.tracks.push(track)

        const moduleNames = [
          `Module 1: ${trackData.name} Foundations`,
          `Module 2: ${trackData.name} Intermediate`,
          `Module 3: ${trackData.name} Advanced`,
          `Module 4: ${trackData.name} Capstone`,
        ]

        const trackModules: any[] = []
        for (let m = 0; m < moduleNames.length; m++) {
          const module = await ensureDocument({
            collection: 'modules',
            data: {
              track: track.id,
              name: moduleNames[m],
              sequence: m + 1,
              durationWeeks: 4 + m,
              objectives: [
                { description: 'Master core concepts and fundamentals.' },
                { description: 'Understand best practices and patterns.' },
                { description: 'Apply knowledge to real-world projects.' },
              ],
              deliverables: [
                {
                  title: `${trackData.name} ${['Fundamentals', 'Intermediate', 'Advanced', 'Capstone'][m]} Project`,
                  description: 'Build a project demonstrating core skills.',
                },
              ],
            },
            where: {
              and: [
                { track: { equals: track.id } },
                { name: { equals: moduleNames[m] } },
              ],
            },
          })
          ctx.modules.push(module)
          trackModules.push(module)
        }

        const subjectNames = [
          `${trackData.name} Fundamentals`,
          `${trackData.name} Intermediate`,
          `${trackData.name} Advanced`,
          `${trackData.name} Capstone`,
        ]

        const trackSubjects: any[] = []
        for (let s = 0; s < subjectNames.length; s++) {
          const subject = await ensureDocument({
            collection: 'subjects',
            data: {
              track: track.id,
              name: subjectNames[s],
              code: `${trackData.code}-${101 + s}`,
              category: s === 0 ? 'core' : s === subjectNames.length - 1 ? 'capstone' : 'elective',
              modules: trackModules.map((m: any) => m.id),
              description: 'Core concepts and foundational knowledge.',
            },
            where: { code: { equals: `${trackData.code}-${101 + s}` } },
          })
          ctx.subjects.push(subject)
          trackSubjects.push(subject)
        }

        const batchNames = [
          `${trackData.name} February 2025`,
          `${trackData.name} March 2025`,
          `${trackData.name} April 2025`,
        ]

        for (let b = 0; b < batchNames.length; b++) {
          const batchName = batchNames[b]
          const startDate = new Date(2025, 1 + b, 3)
          const endDate = new Date(2025, 6 + b, 25)
          const batch = await ensureDocument({
            collection: 'batches',
            data: {
              institute: institute.id,
              name: batchName,
              startDate: startDate.toISOString().split('T')[0],
              endDate: endDate.toISOString().split('T')[0],
              isActive: true,
              capacity: 40 + b * 10,
              notes: `${trackData.mode} cohort with comprehensive curriculum.`,
            },
            where: { name: { equals: batchName } },
          })
          ctx.batches.push(batch)

          const classGroupName = `${trackData.code}-${2025}-${String.fromCharCode(65 + b)}`
          const classGroup = await ensureDocument({
            collection: 'class-groups',
            data: {
              name: classGroupName,
              track: track.id,
              batch: batch.id,
              branch: branch.id,
              mode: 'hybrid',
              startDate: startDate.toISOString().split('T')[0],
              endDate: endDate.toISOString().split('T')[0],
              capacity: 20 + b * 5,
              schedule: [
                { dayOfWeek: 'monday', startTime: '09:30', endTime: '11:30', location: 'Lab 1', deliveryMode: 'in-person' },
                { dayOfWeek: 'thursday', startTime: '19:00', endTime: '21:00', location: 'Virtual', deliveryMode: 'live-online' },
              ],
            },
            where: { name: { equals: classGroupName } },
          })
          ctx.classGroups.push(classGroup)

          const sessionTitles = [
            `${batchName} Kickoff Workshop`,
            `${batchName} Week 1 Session`,
            `${batchName} Week 2 Session`,
            `${batchName} Week 3 Session`,
          ]

          for (let s = 0; s < sessionTitles.length; s++) {
            const sessionDate = new Date(startDate)
            sessionDate.setDate(sessionDate.getDate() + s * 7)
            const classSession = await ensureDocument({
              collection: 'class-sessions',
              data: {
                title: sessionTitles[s],
                classGroup: classGroup.id,
                module: trackModules[s % trackModules.length].id,
                subject: trackSubjects[s % trackSubjects.length].id,
                date: sessionDate.toISOString().split('T')[0],
                startTime: '09:30',
                endTime: '11:30',
                location: s % 2 === 0 ? 'Lab 1' : 'Virtual',
                status: s === 0 ? 'scheduled' : 'scheduled',
              },
              where: { title: { equals: sessionTitles[s] } },
            })
            ctx.classSessions.push(classSession)
          }
        }
      }
    }
  }

  ctx.coreSeeded = true
}

const seedPeople: SeedStep = async (ctx) => {
  if (ctx.peopleSeeded) return

  await seedCore(ctx)

  const firstNames = [
    'Arjun', 'Priya', 'Rohan', 'Ananya', 'Vikram', 'Sneha', 'Aditya', 'Kavya', 'Rahul', 'Meera',
    'Karan', 'Divya', 'Aryan', 'Isha', 'Neeraj', 'Pooja', 'Siddharth', 'Riya', 'Aman', 'Shreya',
    'Raj', 'Anjali', 'Vivek', 'Nisha', 'Kunal', 'Tanvi', 'Harsh', 'Aishwarya', 'Rohit', 'Sakshi',
    'Manish', 'Deepika', 'Nikhil', 'Swati', 'Gaurav', 'Preeti', 'Abhishek', 'Jyoti', 'Saurabh', 'Monika',
    'Amit', 'Ritika', 'Varun', 'Shilpa', 'Prateek', 'Neha', 'Yash', 'Kritika', 'Akash', 'Pallavi',
  ]

  const lastNames = [
    'Sharma', 'Patel', 'Singh', 'Kumar', 'Gupta', 'Mehta', 'Reddy', 'Rao', 'Joshi', 'Verma',
    'Malhotra', 'Agarwal', 'Nair', 'Iyer', 'Menon', 'Desai', 'Shah', 'Kapoor', 'Bansal', 'Chopra',
    'Arora', 'Saxena', 'Tiwari', 'Mishra', 'Pandey', 'Yadav', 'Jain', 'Bhatt', 'Gandhi', 'Seth',
    'Khanna', 'Sood', 'Bedi', 'Dutta', 'Bose', 'Sen', 'Das', 'Roy', 'Banerjee', 'Mukherjee',
  ]

  const mentorFirstNames = [
    'Neha', 'Rajesh', 'Priyanka', 'Amit', 'Sneha', 'Vikram', 'Anjali', 'Rohit', 'Kavya', 'Siddharth',
    'Deepak', 'Meera', 'Karan', 'Riya', 'Aditya', 'Pooja', 'Harsh', 'Divya', 'Nikhil', 'Ananya',
  ]

  const mentorLastNames = [
    'Singh', 'Sharma', 'Patel', 'Kumar', 'Gupta', 'Mehta', 'Reddy', 'Rao', 'Joshi', 'Verma',
  ]

  const expertiseAreas = [
    ['Node.js', 'React'], ['Python', 'Django'], ['Java', 'Spring Boot'], ['Angular', 'TypeScript'],
    ['AWS', 'DevOps'], ['MongoDB', 'PostgreSQL'], ['Docker', 'Kubernetes'], ['Flutter', 'React Native'],
    ['TensorFlow', 'PyTorch'], ['Azure', 'Cloud Architecture'],
  ]

  ctx.superAdmin = []
  const superAdminData = [
    { email: 'admin@codehub.school', firstName: 'System', lastName: 'Admin' },
    { email: 'admin2@codehub.school', firstName: 'Super', lastName: 'User' },
    { email: 'admin3@codehub.school', firstName: 'Master', lastName: 'Admin' },
    { email: 'admin4@codehub.school', firstName: 'Root', lastName: 'Administrator' },
  ]

  for (const adminData of superAdminData) {
    const admin = await ensureDocument({
      collection: 'users',
      data: {
        email: adminData.email,
        password: 'Admin123!',
        firstName: adminData.firstName,
        lastName: adminData.lastName,
        systemRole: 'superAdmin',
        isActive: true,
      },
      where: { email: { equals: adminData.email } },
    })
    ctx.superAdmin.push(admin)
  }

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

  await ensureDocument({
    collection: 'roles',
    data: {
      name: 'Student Support Specialist',
      slug: 'student-support',
      description: 'Provides support and guidance to students.',
    },
    where: { slug: { equals: 'student-support' } },
  })

  await ensureDocument({
    collection: 'roles',
    data: {
      name: 'Academic Coordinator',
      slug: 'academic-coordinator',
      description: 'Coordinates academic activities and curriculum.',
    },
    where: { slug: { equals: 'academic-coordinator' } },
  })

  await ensureDocument({
    collection: 'roles',
    data: {
      name: 'Finance Manager',
      slug: 'finance-manager',
      description: 'Manages fee structures, invoices, and financial aid.',
    },
    where: { slug: { equals: 'finance-manager' } },
  })

  await ensureDocument({
    collection: 'roles',
    data: {
      name: 'Placement Officer',
      slug: 'placement-officer',
      description: 'Coordinates job placements and career services.',
    },
    where: { slug: { equals: 'placement-officer' } },
  })

  ctx.staffUsers = []
  ctx.staffProfiles = []
  ctx.mentorUsers = []
  ctx.mentorProfiles = []
  ctx.studentUsers = []
  ctx.studentProfiles = []
  ctx.guardianProfiles = []

  for (let i = 0; i < ctx.institutes!.length; i++) {
    const institute = ctx.institutes![i]
    const instituteBranches = ctx.branches!.filter((b: any) => b.institute === institute.id)

    const staffUser = await ensureDocument({
      collection: 'users',
      data: {
        email: `staff${i + 1}@codehub.school`,
        password: 'Staff123!',
        firstName: firstNames[i * 2],
        lastName: lastNames[i * 2],
        systemRole: 'staff',
        roles: ctx.admissionsRole ? [ctx.admissionsRole.id] : [],
        institutes: [institute.id],
        branches: instituteBranches.map((b: any) => b.id),
        isActive: true,
      },
      where: { email: { equals: `staff${i + 1}@codehub.school` } },
    })
    ctx.staffUsers.push(staffUser)

    const staffProfile = await ensureDocument({
      collection: 'staff-profiles',
      data: {
        user: staffUser.id,
        institute: institute.id,
        branch: instituteBranches[0]?.id,
        title: 'Admissions Lead',
        department: 'Admissions',
        joinedOn: '2023-08-01',
      },
      where: { user: { equals: staffUser.id } },
    })
    ctx.staffProfiles.push(staffProfile)

    const mentorsPerInstitute = 7
    for (let m = 0; m < mentorsPerInstitute; m++) {
      const mentorIndex = i * mentorsPerInstitute + m
      const mentorUser = await ensureDocument({
        collection: 'users',
        data: {
          email: `mentor${i + 1}-${m + 1}@codehub.school`,
          password: 'Mentor123!',
          firstName: mentorFirstNames[mentorIndex % mentorFirstNames.length],
          lastName: mentorLastNames[mentorIndex % mentorLastNames.length],
          systemRole: 'mentor',
          roles: ctx.mentorRole ? [ctx.mentorRole.id] : [],
          institutes: [institute.id],
          branches: instituteBranches.map((b: any) => b.id),
          batches: ctx.batches!
            .filter((b: any) => b.institute === institute.id)
            .map((b: any) => b.id),
          isActive: true,
        },
        where: { email: { equals: `mentor${i + 1}-${m + 1}@codehub.school` } },
      })
      ctx.mentorUsers.push(mentorUser)

      const mentorProfile = await ensureDocument({
        collection: 'mentor-profiles',
        data: {
          user: mentorUser.id,
          primaryInstitute: institute.id,
          primaryBranch: instituteBranches[0]?.id,
          bio: `Senior mentor with ${5 + (m % 5)}+ years in technology development.`,
          experienceYears: 5 + (m % 5),
          expertise: expertiseAreas[mentorIndex % expertiseAreas.length].map((label) => ({ label })),
          availability: {
            preferredModes: ['hybrid', 'online'],
            weeklyHours: 15 + (m % 10),
          },
        },
        where: { user: { equals: mentorUser.id } },
      })
      ctx.mentorProfiles.push(mentorProfile)
    }
  }

  let studentCounter = 0
  const totalStudents = 75

  const studentData: Array<{
    institute: any
    batch: any
    classGroup: any
    instituteBranches: any[]
    studentIndex: number
  }> = []

  for (let i = 0; i < ctx.institutes!.length; i++) {
    const institute = ctx.institutes![i]
    const instituteBatches = ctx.batches!.filter((b: any) => b.institute === institute.id)
    const studentsPerBatch = Math.floor(totalStudents / (ctx.institutes!.length * instituteBatches.length))

    for (const batch of instituteBatches) {
      const batchClassGroups = ctx.classGroups!.filter((cg: any) => cg.batch === batch.id)
      const instituteBranches = ctx.branches!.filter((b: any) => b.institute === institute.id)

      for (let s = 0; s < studentsPerBatch && studentCounter < totalStudents; s++) {
        studentData.push({
          institute,
          batch,
          classGroup: batchClassGroups[s % batchClassGroups.length],
          instituteBranches,
          studentIndex: studentCounter++,
        })
      }
    }
  }

  await processBatch(
    studentData,
    async (data, idx) => {
      const { institute, batch, classGroup, instituteBranches, studentIndex } = data
      const studentUser = await ensureDocument({
        collection: 'users',
        data: {
          email: `student${studentIndex + 1}@codehub.school`,
          password: 'Student123!',
          firstName: firstNames[studentIndex % firstNames.length],
          lastName: lastNames[studentIndex % lastNames.length],
          systemRole: 'student',
          institutes: [institute.id],
          branches: instituteBranches.map((b: any) => b.id),
          batches: [batch.id],
          isActive: true,
        },
        where: { email: { equals: `student${studentIndex + 1}@codehub.school` } },
      })
      ctx.studentUsers!.push(studentUser)

      const admissionNumber = `CH-${batch.name.substring(0, 2).toUpperCase()}-2025-${String(studentIndex + 1).padStart(3, '0')}`
      const studentProfile = await ensureDocument({
        collection: 'student-profiles',
        data: {
          user: studentUser.id,
          institute: institute.id,
          branch: classGroup?.branch || instituteBranches[0]?.id,
          batch: batch.id,
          status: 'enrolled',
          admissionNumber,
          enrollmentDate: batch.startDate,
          emergencyContacts: [
            {
              name: `${lastNames[(studentIndex + 1) % lastNames.length]} ${firstNames[(studentIndex + 1) % firstNames.length]}`,
              phone: `+91-${9000000000 + studentIndex}`,
              relation: studentIndex % 2 === 0 ? 'Father' : 'Mother',
            },
          ],
        },
        where: { admissionNumber: { equals: admissionNumber } },
      })
      ctx.studentProfiles!.push(studentProfile)

      const guardianProfile = await ensureDocument({
        collection: 'guardian-profiles',
        data: {
          primaryContactName: `${lastNames[(studentIndex + 1) % lastNames.length]} ${firstNames[(studentIndex + 1) % firstNames.length]}`,
          relationshipToStudent: studentIndex % 2 === 0 ? 'Father' : 'Mother',
          phone: `+91-${9000000000 + studentIndex}`,
          email: `guardian${studentIndex + 1}@example.com`,
          students: [studentProfile.id],
        },
        where: { email: { equals: `guardian${studentIndex + 1}@example.com` } },
      })
      ctx.guardianProfiles!.push(guardianProfile)

      return { studentUser, studentProfile, guardianProfile }
    },
    10,
    'students',
  )

  ctx.peopleSeeded = true
}

const seedOperations: SeedStep = async (ctx) => {
  if (ctx.operationsSeeded) return

  await seedPeople(ctx)

  ctx.enrollments = []

  const enrollmentData = ctx.studentProfiles!.map((studentProfile, i) => {
    const batch = ctx.batches!.find((b: any) => b.id === studentProfile.batch)
    const track = batch ? ctx.tracks!.find((t: any) => t.institute === batch.institute) : null
    const classGroup =
      batch && track
        ? ctx.classGroups!.find((cg: any) => cg.batch === batch.id && cg.track === track.id)
        : null
    return { studentProfile, batch, track, classGroup, index: i }
  }).filter((data) => data.batch && data.track && data.classGroup)

  await processBatch(
    enrollmentData,
    async (data, idx) => {
      const { studentProfile, batch, track, classGroup, index: i } = data
      const enrollmentNumber = `ENR-${batch.name.substring(0, 2).toUpperCase()}-2025-${String(i + 1).padStart(3, '0')}`
      const enrollment = await ensureDocument({
        collection: 'enrollments',
        data: {
          enrollmentNumber,
          student: studentProfile.id,
          batch: batch.id,
          track: track.id,
          classGroup: classGroup.id,
          status: 'active',
          joinedOn: batch.startDate,
        },
        where: { enrollmentNumber: { equals: enrollmentNumber } },
      })
      ctx.enrollments!.push(enrollment)

      const classSession = ctx.classSessions!.find((cs: any) => cs.classGroup === classGroup.id)
      if (classSession) {
        const mentorProfile = ctx.mentorProfiles!.find(
          (mp: any) => mp.primaryInstitute === batch.institute,
        )
        if (mentorProfile) {
          await ensureDocument({
            collection: 'attendance-records',
            data: {
              date: batch.startDate,
              classSession: classSession.id,
              student: studentProfile.id,
              mentor: mentorProfile.id,
              status: i % 10 === 0 ? 'absent' : i % 15 === 0 ? 'late' : 'present',
              remarks: i % 10 === 0 ? 'Absent due to prior commitment.' : 'Attended session.',
            },
            where: {
              and: [
                { classSession: { equals: classSession.id } },
                { student: { equals: studentProfile.id } },
                { date: { equals: batch.startDate } },
              ],
            },
          })
        }
      }

      // Create leave requests for more students (every 8th student instead of every 20th)
      if (i % 8 === 0) {
        const staffProfile = ctx.staffProfiles!.find(
          (sp: any) => sp.institute === batch.institute,
        )
        if (staffProfile) {
          const leaveReasons = [
            'Personal work requiring absence.',
            'Medical appointment scheduled.',
            'Family emergency requiring attention.',
            'Prior commitment that cannot be rescheduled.',
            'Health-related absence.',
          ]
          const leaveStatuses = ['pending', 'approved', 'rejected']
          const status = leaveStatuses[i % 3]
          
          await ensureDocument({
            collection: 'leave-requests',
            data: {
              requesterType: 'student',
              student: studentProfile.id,
              subject: `Leave request - Student ${i + 1}`,
              reason: leaveReasons[i % leaveReasons.length],
              startDate: batch.startDate,
              endDate: batch.startDate,
              status: status,
              approvals:
                status === 'approved'
                  ? [
                      {
                        reviewer: staffProfile.id,
                        status: 'approved',
                        comment: 'Approved - inform mentor.',
                        timestamp: batch.startDate,
                      },
                    ]
                  : status === 'rejected'
                  ? [
                      {
                        reviewer: staffProfile.id,
                        status: 'rejected',
                        comment: 'Rejected - insufficient reason provided.',
                        timestamp: batch.startDate,
                      },
                    ]
                  : [],
            },
            where: {
              subject: { equals: `Leave request - Student ${i + 1}` },
            },
          })
        }
      }

      return enrollment
    },
    10,
    'enrollments',
  )

  ctx.operationsSeeded = true
}

const seedFinance: SeedStep = async (ctx) => {
  if (ctx.financeSeeded) return

  await seedOperations(ctx)

  ctx.invoices = []

  const financeData = ctx.enrollments!.map((enrollment, i) => {
    const studentProfile = ctx.studentProfiles!.find((sp: any) => sp.id === enrollment.student)
    const batch = ctx.batches!.find((b: any) => b.id === enrollment.batch)
    const track = ctx.tracks!.find((t: any) => t.id === enrollment.track)
    return { enrollment, studentProfile, batch, track, index: i }
  }).filter((data) => data.studentProfile && data.batch && data.track)

  await processBatch(
    financeData,
    async (data, idx) => {
      const { enrollment, studentProfile, batch, track, index: i } = data
      const feeAmounts = [80000, 90000, 100000, 75000, 85000]
      const tuitionAmount = feeAmounts[i % feeAmounts.length]
      const materialsAmount = 5000 + (i % 3) * 1000

      const feeStructure = await ensureDocument({
        collection: 'fee-structures',
        data: {
          institute: batch.institute,
          batch: batch.id,
          track: track.id,
          name: `${track.name} Tuition Plan`,
          code: `${track.code}-TUITION-2025`,
          currency: 'INR',
          components: [
            { label: 'Tuition', amount: tuitionAmount, frequency: 'one-time', dueOffsetDays: 0 },
            { label: 'Materials', amount: materialsAmount, frequency: 'one-time', dueOffsetDays: 7 },
          ],
          taxRate: 18,
        },
        where: { code: { equals: `${track.code}-TUITION-2025` } },
      })

      const invoiceNumber = `INV-${track.code}-2025-${String(i + 1).padStart(3, '0')}`
      const total = tuitionAmount + materialsAmount
      const discount = i % 5 === 0 ? 5000 : 0
      const taxAmount = Math.round((total - discount) * 0.18)
      const finalTotal = total - discount + taxAmount
      const paidAmount = i % 3 === 0 ? Math.floor(finalTotal * 0.6) : i % 4 === 0 ? finalTotal : 0
      const balance = finalTotal - paidAmount

      const invoice = await ensureDocument({
        collection: 'fee-invoices',
        data: {
          invoiceNumber,
          student: studentProfile.id,
          enrollment: enrollment.id,
          feeStructure: feeStructure.id,
          issueDate: batch.startDate,
          dueDate: new Date(new Date(batch.startDate).getTime() + 14 * 24 * 60 * 60 * 1000)
            .toISOString()
            .split('T')[0],
          status: balance === 0 ? 'paid' : paidAmount > 0 ? 'partial' : 'pending',
          lineItems: [
            { label: 'Tuition', amount: tuitionAmount },
            { label: 'Materials', amount: materialsAmount },
          ],
          discounts: discount > 0 ? [{ label: 'Early Bird', amount: discount }] : [],
          taxAmount,
          total: finalTotal,
          balance,
        },
        where: { invoiceNumber: { equals: invoiceNumber } },
      })
      ctx.invoices!.push(invoice)

      if (paidAmount > 0) {
        const staffProfile = ctx.staffProfiles!.find(
          (sp: any) => sp.institute === batch.institute,
        )
        if (staffProfile) {
          await ensureDocument({
            collection: 'fee-payments',
            data: {
              receiptNumber: `PAY-${track.code}-2025-${String(i + 1).padStart(3, '0')}`,
              invoice: invoice.id,
              amount: paidAmount,
              paymentDate: new Date(new Date(batch.startDate).getTime() + 2 * 24 * 60 * 60 * 1000)
                .toISOString()
                .split('T')[0],
              method: i % 2 === 0 ? 'online' : 'bank-transfer',
              status: 'completed',
              reference: `PAYU-${100000 + i}`,
              receivedBy: staffProfile.id,
            },
            where: {
              receiptNumber: { equals: `PAY-${track.code}-2025-${String(i + 1).padStart(3, '0')}` },
            },
          })
        }
      }

      if (i % 10 === 0) {
        await ensureDocument({
          collection: 'financial-aid',
          data: {
            name: `Merit Scholarship - Student ${i + 1}`,
            type: 'scholarship',
            student: studentProfile.id,
            batch: batch.id,
            amount: 10000 + (i % 5) * 2000,
            effectiveFrom: batch.startDate,
            status: 'approved',
            conditions: 'Maintain attendance above 90%.',
          },
          where: { name: { equals: `Merit Scholarship - Student ${i + 1}` } },
        })
      }

      return invoice
    },
    10,
    'finance',
  )

  ctx.financeSeeded = true
}

const seedEngagement: SeedStep = async (ctx) => {
  if (ctx.engagementSeeded) return

  await seedPeople(ctx)

  const announcementBodies = [
    {
      root: {
        type: 'root',
        version: 1,
        children: [
          {
            type: 'paragraph',
            version: 1,
            children: [{ type: 'text', version: 1, text: 'Orientation kicks off Monday at 9:30 AM.' }],
          },
        ],
      },
    },
    {
      root: {
        type: 'root',
        version: 1,
        children: [
          {
            type: 'paragraph',
            version: 1,
            children: [{ type: 'text', version: 1, text: 'Mid-term assessments scheduled for next week.' }],
          },
        ],
      },
    },
    {
      root: {
        type: 'root',
        version: 1,
        children: [
          {
            type: 'paragraph',
            version: 1,
            children: [{ type: 'text', version: 1, text: 'Career fair registration now open.' }],
          },
        ],
      },
    },
  ]

  for (let i = 0; i < ctx.institutes!.length; i++) {
    const institute = ctx.institutes![i]
    const instituteBranches = ctx.branches!.filter((b: any) => b.institute === institute.id)
    const instituteClassGroups = ctx.classGroups!.filter((cg: any) => {
      const batch = ctx.batches!.find((b: any) => b.id === cg.batch)
      return batch && batch.institute === institute.id
    })

    for (let a = 0; a < 3; a++) {
      const announcement = await ensureDocument({
        collection: 'announcements',
        data: {
          institute: institute.id,
          title: `Announcement ${a + 1} - ${institute.name}`,
          body: announcementBodies[a % announcementBodies.length],
          priority: a === 0 ? 'high' : a === 1 ? 'medium' : 'low',
          publishAt: new Date(2025, 1, 1 + a * 10).toISOString().split('T')[0],
          channels: ['in-app', 'email'],
          audience: {
            branches: instituteBranches.map((b: any) => b.id),
            classGroups: instituteClassGroups.map((cg: any) => cg.id),
            roles: ctx.mentorRole ? [ctx.mentorRole.id] : [],
          },
        },
        where: { title: { equals: `Announcement ${a + 1} - ${institute.name}` } },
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
                  text: `Join us for ${['Career Prep Workshop', 'Tech Talk Series', 'Hackathon'][a]}.`,
                },
              ],
            },
          ],
        },
      }

      const event = await ensureDocument({
        collection: 'events',
        data: {
          institute: institute.id,
          name: `${['Career Prep Workshop', 'Tech Talk Series', 'Hackathon'][a]} - ${institute.name}`,
          description: eventDescription,
          startDateTime: new Date(2025, 2 + a, 15, 10, 0, 0).toISOString(),
          endDateTime: new Date(2025, 2 + a, 15, 13, 0, 0).toISOString(),
          location: 'Auditorium / Zoom',
          isMandatory: a === 0,
          audience: {
            branches: instituteBranches.map((b: any) => b.id),
            classGroups: instituteClassGroups.map((cg: any) => cg.id),
          },
          rsvp: {
            required: true,
            maxAttendees: 50 + a * 20,
            deadline: new Date(2025, 2 + a, 10).toISOString().split('T')[0],
          },
        },
        where: {
          name: { equals: `${['Career Prep Workshop', 'Tech Talk Series', 'Hackathon'][a]} - ${institute.name}` },
        },
      })

      const instituteStudentUsers = ctx.studentUsers!.filter((su: any) =>
        su.institutes?.includes(institute.id),
      )
      const instituteMentorUsers = ctx.mentorUsers!.filter((mu: any) =>
        mu.institutes?.includes(institute.id),
      )

      await ensureDocument({
        collection: 'notifications',
        data: {
          title: `Notification ${a + 1} - ${institute.name}`,
          message: `Important update: ${['Orientation starts tomorrow', 'Assessment schedule released', 'Event registration open'][a]}.`,
          channels: ['push', 'in-app'],
          status: 'sent',
          sentAt: new Date(2025, 1, 1 + a * 10).toISOString().split('T')[0],
          announcement: announcement.id,
          recipients: [...instituteStudentUsers.map((u: any) => u.id), ...instituteMentorUsers.map((u: any) => u.id)],
        },
        where: { title: { equals: `Notification ${a + 1} - ${institute.name}` } },
      })
    }

    const studentProfile = ctx.studentProfiles!.find(
      (sp: any) => sp.institute === institute.id,
    )
    const staffProfile = ctx.staffProfiles!.find((sp: any) => sp.institute === institute.id)
    if (studentProfile && staffProfile) {
      const ticketSubjects = [
        `Support Ticket - Platform Access Issue`,
        `Support Ticket - Payment Query`,
        `Support Ticket - Course Material Request`,
        `Support Ticket - Technical Support`,
      ]
      const ticketPriorities = ['high', 'medium', 'low', 'high']
      const ticketStatuses = ['in-progress', 'open', 'resolved', 'closed']
      
      for (let t = 0; t < 4; t++) {
        await ensureDocument({
          collection: 'tickets',
          data: {
            subject: `${ticketSubjects[t]} - ${institute.name}`,
            description: `Student requires assistance: ${ticketSubjects[t].toLowerCase()}.`,
            priority: ticketPriorities[t],
            status: ticketStatuses[t],
            requester: {
              student: studentProfile.id,
            },
            assignedTo: staffProfile.id,
            comments: [
              {
                author: staffProfile.user,
                message: t === 2 ? 'Issue resolved.' : 'Investigating the issue.',
                createdAt: new Date(2025, 1, 2 + t).toISOString().split('T')[0],
              },
            ],
          },
          where: { subject: { equals: `${ticketSubjects[t]} - ${institute.name}` } },
        })
      }
    }
  }

  ctx.engagementSeeded = true
}

const seedAnalytics: SeedStep = async (ctx) => {
  if (ctx.analyticsSeeded) return

  await seedOperations(ctx)

  const metricsData: Array<{ classGroup: any; batch: any; weekOffset: number }> = []
  for (const classGroup of ctx.classGroups!) {
    const batch = ctx.batches!.find((b: any) => b.id === classGroup.batch)
    if (batch) {
      for (let week = 0; week < 4; week++) {
        metricsData.push({ classGroup, batch, weekOffset: week })
      }
    }
  }

  await processBatch(
    metricsData,
    async (data) => {
      const { classGroup, batch, weekOffset } = data
      const snapshotDate = new Date(new Date(batch.startDate).getTime() + (7 + weekOffset * 7) * 24 * 60 * 60 * 1000)
      const metricTypes = ['attendance', 'academic', 'placement', 'finance']
      return await ensureDocument({
        collection: 'metrics-snapshots',
        data: {
          institute: batch.institute,
          classGroup: classGroup.id,
          type: metricTypes[weekOffset % metricTypes.length],
          snapshotDate: snapshotDate.toISOString().split('T')[0],
          data: {
            attendanceRate: 0.85 + Math.random() * 0.1,
            absences: Math.floor(Math.random() * 5),
            lateArrivals: Math.floor(Math.random() * 3),
          },
        },
        where: {
          and: [
            { type: { equals: metricTypes[weekOffset % metricTypes.length] } },
            {
              snapshotDate: {
                equals: snapshotDate.toISOString().split('T')[0],
              },
            },
            { classGroup: { equals: classGroup.id } },
          ],
        },
      })
    },
    10,
    'metrics',
  )

  const activityLogData = ctx.enrollments!.filter((_, i) => i % 5 === 0).map((enrollment) => {
    const batch = ctx.batches!.find((b: any) => b.id === enrollment.batch)
    const staffUser = batch
      ? ctx.staffUsers!.find((su: any) => su.institutes?.includes(batch.institute))
      : null
    return { enrollment, batch, staffUser }
  }).filter((data) => data.batch && data.staffUser)

  await processBatch(
    activityLogData,
    async (data) => {
      const { enrollment, batch, staffUser } = data
      return await ensureDocument({
        collection: 'activity-logs',
        data: {
          action: 'Created enrollment',
          module: 'enrollment',
          actor: staffUser.id,
          institute: batch.institute,
          targetCollection: 'enrollments',
          targetId: enrollment.id,
          details: {
            enrollmentNumber: enrollment.enrollmentNumber,
            batch: batch.name,
          },
        },
        where: {
          and: [
            { action: { equals: 'Created enrollment' } },
            { targetId: { equals: enrollment.id } },
          ],
        },
      })
    },
    10,
    'activity-logs',
  )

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

