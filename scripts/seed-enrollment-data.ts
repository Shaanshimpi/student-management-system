import 'dotenv/config'
import payload from 'payload'
import config from '../src/payload.config'

/**
 * Seed file to add comprehensive enrollment-related data
 * This script creates:
 * 1. Attendance records for class sessions
 * 2. Leave requests for students
 * 3. Fee structures (if needed)
 * 4. Fee invoices
 * 5. Fee payments
 * 6. Financial aid records
 * 7. Additional class sessions for attendance tracking
 */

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

const seedEnrollmentData = async () => {
  await payload.init({ config })

  console.log('🚀 Starting enrollment data seed...')

  // Fetch existing data
  console.log('📋 Fetching existing data...')
  
  const [
    enrollmentsResult,
    studentsResult,
    batchesResult,
    tracksResult,
    classGroupsResult,
    classSessionsResult,
    mentorProfilesResult,
    staffProfilesResult,
    feeStructuresResult,
    existingInvoicesResult,
  ] = await Promise.all([
    payload.find({
      collection: 'enrollments',
      limit: 1000,
      overrideAccess: true,
      depth: 2,
    }),
    payload.find({
      collection: 'student-profiles',
      limit: 1000,
      overrideAccess: true,
      depth: 1,
    }),
    payload.find({
      collection: 'batches',
      limit: 1000,
      overrideAccess: true,
      depth: 1,
    }),
    payload.find({
      collection: 'tracks',
      limit: 1000,
      overrideAccess: true,
      depth: 1,
    }),
    payload.find({
      collection: 'class-groups',
      limit: 1000,
      overrideAccess: true,
      depth: 1,
    }),
    payload.find({
      collection: 'class-sessions',
      limit: 1000,
      overrideAccess: true,
      depth: 1,
    }),
    payload.find({
      collection: 'mentor-profiles',
      limit: 1000,
      overrideAccess: true,
      depth: 1,
    }),
    payload.find({
      collection: 'staff-profiles',
      limit: 1000,
      overrideAccess: true,
      depth: 1,
    }),
    payload.find({
      collection: 'fee-structures',
      limit: 1000,
      overrideAccess: true,
      depth: 1,
    }),
    payload.find({
      collection: 'fee-invoices',
      limit: 1000,
      overrideAccess: true,
      depth: 1,
    }),
  ])

  const enrollments = enrollmentsResult.docs || []
  const students = studentsResult.docs || []
  const batches = batchesResult.docs || []
  const tracks = tracksResult.docs || []
  const classGroups = classGroupsResult.docs || []
  const classSessions = classSessionsResult.docs || []
  const mentorProfiles = mentorProfilesResult.docs || []
  const staffProfiles = staffProfilesResult.docs || []
  const feeStructures = feeStructuresResult.docs || []
  const existingInvoices = existingInvoicesResult.docs || []

  console.log(`📊 Found:`)
  console.log(`   - ${enrollments.length} enrollments`)
  console.log(`   - ${students.length} students`)
  console.log(`   - ${batches.length} batches`)
  console.log(`   - ${tracks.length} tracks`)
  console.log(`   - ${classGroups.length} class groups`)
  console.log(`   - ${classSessions.length} class sessions`)
  console.log(`   - ${mentorProfiles.length} mentor profiles`)
  console.log(`   - ${staffProfiles.length} staff profiles`)
  console.log(`   - ${feeStructures.length} fee structures`)
  console.log(`   - ${existingInvoices.length} existing invoices`)

  if (enrollments.length === 0) {
    console.error('❌ No enrollments found. Please run the enrollment seed file first.')
    process.exit(1)
  }

  // ============================================
  // 1. CREATE ADDITIONAL CLASS SESSIONS
  // ============================================
  console.log('\n📅 Creating additional class sessions for attendance tracking...')
  
  const sessionsToCreate: Array<{ classGroup: any; batch: any; weekOffset: number }> = []
  for (const classGroup of classGroups) {
    const batch = batches.find((b: any) => 
      typeof classGroup.batch === 'object' ? b.id === classGroup.batch.id : b.id === classGroup.batch
    )
    if (batch && batch.startDate) {
      // Create sessions for 8 weeks
      for (let week = 0; week < 8; week++) {
        sessionsToCreate.push({ classGroup, batch, weekOffset: week })
      }
    }
  }

  const newSessions = await processBatch(
    sessionsToCreate,
    async (data, idx) => {
      const { classGroup, batch, weekOffset } = data
      const sessionDate = new Date(batch.startDate)
      sessionDate.setDate(sessionDate.getDate() + weekOffset * 7)

      // Check if session already exists
      const existingSession = classSessions.find((cs: any) => {
        const csDate = typeof cs.date === 'string' ? new Date(cs.date) : cs.date
        const csClassGroup = typeof cs.classGroup === 'object' ? cs.classGroup.id : cs.classGroup
        return (
          csClassGroup === classGroup.id &&
          csDate.toDateString() === sessionDate.toDateString()
        )
      })

      if (existingSession) {
        return existingSession
      }

      // Find track and subject for this class group
      const track = tracks.find((t: any) => 
        typeof classGroup.track === 'object' ? t.id === classGroup.track.id : t.id === classGroup.track
      )

      const session = await ensureDocument({
        collection: 'class-sessions',
        data: {
          title: `Week ${weekOffset + 1} Session - ${classGroup.name || 'Class'}`,
          classGroup: classGroup.id,
          module: null, // Can be set if modules exist
          subject: null, // Can be set if subjects exist
          date: sessionDate.toISOString().split('T')[0],
          startTime: '09:30',
          endTime: '11:30',
          location: weekOffset % 2 === 0 ? 'Lab 1' : 'Virtual',
          status: sessionDate < new Date() ? 'completed' : 'scheduled',
        },
        where: {
          and: [
            { classGroup: { equals: classGroup.id } },
            { date: { equals: sessionDate.toISOString().split('T')[0] } },
          ],
        },
      })

      return session
    },
    10,
    'class sessions',
  )

  const allSessions = [...classSessions, ...newSessions.filter((s: any) => s && !classSessions.some((cs: any) => cs.id === s.id))]
  console.log(`✅ Created/verified ${allSessions.length} class sessions`)

  // ============================================
  // 2. CREATE ATTENDANCE RECORDS
  // ============================================
  console.log('\n📝 Creating attendance records...')

  const attendanceData: Array<{
    enrollment: any
    student: any
    classSession: any
    mentor: any
    date: string
  }> = []

  for (const enrollment of enrollments.slice(0, 80)) { // Limit to 80 enrollments
    const student = typeof enrollment.student === 'object' ? enrollment.student : students.find((s: any) => s.id === enrollment.student)
    const classGroup = typeof enrollment.classGroup === 'object' ? enrollment.classGroup : classGroups.find((cg: any) => cg.id === enrollment.classGroup)
    
    if (!student || !classGroup) continue

    // Find sessions for this class group
    const groupSessions = allSessions.filter((cs: any) => {
      const csClassGroup = typeof cs.classGroup === 'object' ? cs.classGroup.id : cs.classGroup
      return csClassGroup === classGroup.id
    })

    // Create attendance for 5-8 sessions per student
    const sessionsForStudent = groupSessions.slice(0, 5 + Math.floor(Math.random() * 4))
    
    for (const session of sessionsForStudent) {
      const mentor = mentorProfiles.find((mp: any) => {
        const mpInstitute = typeof mp.primaryInstitute === 'object' ? mp.primaryInstitute.id : mp.primaryInstitute
        const batch = batches.find((b: any) => 
          typeof enrollment.batch === 'object' ? b.id === enrollment.batch.id : b.id === enrollment.batch
        )
        const batchInstitute = batch && (typeof batch.institute === 'object' ? batch.institute.id : batch.institute)
        return mpInstitute === batchInstitute
      }) || mentorProfiles[0]

      if (mentor && session.date) {
        attendanceData.push({
          enrollment,
          student,
          classSession: session,
          mentor,
          date: typeof session.date === 'string' ? session.date : session.date.toISOString().split('T')[0],
        })
      }
    }
  }

  const createdAttendance = await processBatch(
    attendanceData,
    async (data, idx) => {
      const { student, classSession, mentor, date } = data
      
      const statuses: Array<'present' | 'absent' | 'late' | 'excused'> = ['present', 'present', 'present', 'late', 'absent', 'excused']
      const status = statuses[idx % statuses.length]
      
      const remarks = {
        present: 'Attended session.',
        late: 'Arrived 10 minutes late.',
        absent: 'Absent without prior notice.',
        excused: 'Absent with valid excuse.',
      }[status]

      return await ensureDocument({
        collection: 'attendance-records',
        data: {
          date,
          classSession: typeof classSession === 'object' ? classSession.id : classSession.id,
          student: student.id,
          mentor: mentor.id,
          status,
          remarks,
          flags: status === 'absent' && idx % 3 === 0 ? [
            { type: 'follow-up', note: 'Follow up with student regarding attendance.' }
          ] : undefined,
        },
        where: {
          and: [
            { classSession: { equals: typeof classSession === 'object' ? classSession.id : classSession.id } },
            { student: { equals: student.id } },
            { date: { equals: date } },
          ],
        },
      })
    },
    10,
    'attendance records',
  )

  console.log(`✅ Created ${createdAttendance.length} attendance records`)

  // ============================================
  // 3. CREATE LEAVE REQUESTS
  // ============================================
  console.log('\n🏖️  Creating leave requests...')

  const leaveReasons = [
    'Medical appointment scheduled.',
    'Family emergency requiring attention.',
    'Personal work requiring absence.',
    'Health-related absence.',
    'Prior commitment that cannot be rescheduled.',
    'Family function attendance.',
    'Medical procedure scheduled.',
  ]

  const leaveSubjects = [
    'Leave request for medical appointment',
    'Leave request for family emergency',
    'Leave request for personal work',
    'Leave request for health reasons',
    'Leave request for family function',
  ]

  const leaveData: Array<{ student: any; batch: any; staff: any; index: number }> = []
  
  // Create leave requests for about 30% of students
  const studentsForLeave = students.slice(0, Math.floor(students.length * 0.3))
  
  for (let i = 0; i < studentsForLeave.length; i++) {
    const student = studentsForLeave[i]
    const enrollment = enrollments.find((e: any) => {
      const eStudent = typeof e.student === 'object' ? e.student.id : e.student
      return eStudent === student.id
    })
    
    if (!enrollment) continue

    const batch = batches.find((b: any) => 
      typeof enrollment.batch === 'object' ? b.id === enrollment.batch.id : b.id === enrollment.batch
    )
    
    const staff = staffProfiles.find((sp: any) => {
      const spInstitute = typeof sp.institute === 'object' ? sp.institute.id : sp.institute
      const batchInstitute = batch && (typeof batch.institute === 'object' ? batch.institute.id : batch.institute)
      return spInstitute === batchInstitute
    }) || staffProfiles[0]

    if (batch && staff) {
      leaveData.push({ student, batch, staff, index: i })
    }
  }

  const createdLeaves = await processBatch(
    leaveData,
    async (data, idx) => {
      const { student, batch, staff, index: i } = data
      
      const statuses: Array<'pending' | 'approved' | 'rejected'> = ['pending', 'approved', 'approved', 'rejected']
      const status = statuses[i % statuses.length]
      
      const startDate = new Date(batch.startDate || new Date())
      startDate.setDate(startDate.getDate() + 10 + (i % 20))
      const endDate = new Date(startDate)
      endDate.setDate(endDate.getDate() + (i % 3)) // 0-2 days leave

      return await ensureDocument({
        collection: 'leave-requests',
        data: {
          requesterType: 'student',
          student: student.id,
          subject: `${leaveSubjects[i % leaveSubjects.length]} - ${student.displayName || `Student ${i + 1}`}`,
          reason: leaveReasons[i % leaveReasons.length],
          startDate: startDate.toISOString().split('T')[0],
          endDate: endDate.toISOString().split('T')[0],
          status,
          approvals: status === 'approved' ? [
            {
              reviewer: staff.id,
              status: 'approved',
              comment: 'Approved - inform mentor.',
              timestamp: startDate.toISOString().split('T')[0],
            },
          ] : status === 'rejected' ? [
            {
              reviewer: staff.id,
              status: 'rejected',
              comment: 'Rejected - insufficient reason provided.',
              timestamp: startDate.toISOString().split('T')[0],
            },
          ] : [],
        },
        where: {
          subject: { equals: `${leaveSubjects[i % leaveSubjects.length]} - ${student.displayName || `Student ${i + 1}`}` },
        },
      })
    },
    10,
    'leave requests',
  )

  console.log(`✅ Created ${createdLeaves.length} leave requests`)

  // ============================================
  // 4. CREATE FEE STRUCTURES (if needed)
  // ============================================
  console.log('\n💰 Creating fee structures...')

  const feeStructureData: Array<{ batch: any; track: any; index: number }> = []
  
  for (const track of tracks) {
    const trackBatches = batches.filter((b: any) => {
      const bInstitute = typeof b.institute === 'object' ? b.institute.id : b.institute
      const tInstitute = typeof track.institute === 'object' ? track.institute.id : track.institute
      return bInstitute === tInstitute
    })

    for (const batch of trackBatches.slice(0, 3)) { // Limit to 3 batches per track
      const existing = feeStructures.find((fs: any) => {
        const fsBatch = typeof fs.batch === 'object' ? fs.batch.id : fs.batch
        const fsTrack = typeof fs.track === 'object' ? fs.track.id : fs.track
        return fsBatch === batch.id && fsTrack === track.id
      })

      if (!existing) {
        feeStructureData.push({ batch, track, index: feeStructureData.length })
      }
    }
  }

  const createdFeeStructures = await processBatch(
    feeStructureData,
    async (data, idx) => {
      const { batch, track } = data
      
      const feeAmounts = [80000, 90000, 100000, 75000, 85000, 95000]
      const tuitionAmount = feeAmounts[idx % feeAmounts.length]
      const materialsAmount = 5000 + (idx % 3) * 1000

      return await ensureDocument({
        collection: 'fee-structures',
        data: {
          institute: typeof batch.institute === 'object' ? batch.institute.id : batch.institute,
          batch: batch.id,
          track: track.id,
          name: `${track.name} Tuition Plan`,
          code: `${track.code || 'TRACK'}-TUITION-2025-${String(idx + 1).padStart(3, '0')}`,
          currency: 'INR',
          components: [
            { label: 'Tuition', amount: tuitionAmount, frequency: 'one-time', dueOffsetDays: 0 },
            { label: 'Materials', amount: materialsAmount, frequency: 'one-time', dueOffsetDays: 7 },
            { label: 'Registration', amount: 2000, frequency: 'one-time', dueOffsetDays: 0 },
          ],
          taxRate: 18,
        },
        where: {
          code: { equals: `${track.code || 'TRACK'}-TUITION-2025-${String(idx + 1).padStart(3, '0')}` },
        },
      })
    },
    10,
    'fee structures',
  )

  console.log(`✅ Created ${createdFeeStructures.length} fee structures`)

  const allFeeStructures = [...feeStructures, ...createdFeeStructures]

  // ============================================
  // 5. CREATE FEE INVOICES
  // ============================================
  console.log('\n🧾 Creating fee invoices...')

  const invoiceData: Array<{ enrollment: any; student: any; batch: any; track: any; feeStructure: any; index: number }> = []

  for (const enrollment of enrollments.slice(0, 80)) {
    const student = typeof enrollment.student === 'object' ? enrollment.student : students.find((s: any) => s.id === enrollment.student)
    const batch = typeof enrollment.batch === 'object' ? enrollment.batch : batches.find((b: any) => b.id === enrollment.batch)
    const track = typeof enrollment.track === 'object' ? enrollment.track : tracks.find((t: any) => t.id === enrollment.track)

    if (!student || !batch || !track) continue

    // Check if invoice already exists
    const existingInvoice = existingInvoices.find((inv: any) => {
      const invStudent = typeof inv.student === 'object' ? inv.student.id : inv.student
      const invEnrollment = typeof inv.enrollment === 'object' ? inv.enrollment.id : inv.enrollment
      return invStudent === student.id && invEnrollment === enrollment.id
    })

    if (existingInvoice) continue

    // Find or create fee structure
    let feeStructure = allFeeStructures.find((fs: any) => {
      const fsBatch = typeof fs.batch === 'object' ? fs.batch.id : fs.batch
      const fsTrack = typeof fs.track === 'object' ? fs.track.id : fs.track
      return fsBatch === batch.id && fsTrack === track.id
    })

    if (!feeStructure && allFeeStructures.length > 0) {
      feeStructure = allFeeStructures[0]
    }

    if (feeStructure) {
      invoiceData.push({ enrollment, student, batch, track, feeStructure, index: invoiceData.length })
    }
  }

  const createdInvoices = await processBatch(
    invoiceData,
    async (data, idx) => {
      const { enrollment, student, batch, track, feeStructure } = data
      
      const feeComponents = typeof feeStructure.components === 'object' && Array.isArray(feeStructure.components)
        ? feeStructure.components
        : [{ label: 'Tuition', amount: 80000 }, { label: 'Materials', amount: 5000 }]
      
      const total = feeComponents.reduce((sum: number, comp: any) => sum + (comp.amount || 0), 0)
      const discount = idx % 5 === 0 ? 5000 : idx % 7 === 0 ? 10000 : 0
      const taxRate = feeStructure.taxRate || 18
      const taxAmount = Math.round((total - discount) * (taxRate / 100))
      const finalTotal = total - discount + taxAmount
      const paidAmount = idx % 3 === 0 ? Math.floor(finalTotal * 0.6) : idx % 4 === 0 ? finalTotal : 0
      const balance = finalTotal - paidAmount

      const trackCode = track.code || 'TRACK'
      const invoiceNumber = `INV-${trackCode}-2025-${String(existingInvoices.length + idx + 1).padStart(4, '0')}`

      const issueDate = batch.startDate || new Date().toISOString().split('T')[0]
      const dueDate = new Date(new Date(issueDate).getTime() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]

      return await ensureDocument({
        collection: 'fee-invoices',
        data: {
          invoiceNumber,
          student: student.id,
          enrollment: enrollment.id,
          feeStructure: feeStructure.id,
          issueDate,
          dueDate,
          status: balance === 0 ? 'paid' : paidAmount > 0 ? 'partial' : 'pending',
          lineItems: feeComponents.map((comp: any) => ({
            label: comp.label || 'Fee',
            amount: comp.amount || 0,
          })),
          discounts: discount > 0 ? [{ label: 'Early Bird Discount', amount: discount }] : [],
          taxAmount,
          total: finalTotal,
          balance,
        },
        where: { invoiceNumber: { equals: invoiceNumber } },
      })
    },
    10,
    'fee invoices',
  )

  console.log(`✅ Created ${createdInvoices.length} fee invoices`)

  // ============================================
  // 6. CREATE FEE PAYMENTS
  // ============================================
  console.log('\n💳 Creating fee payments...')

  const paymentMethods: Array<'cash' | 'card' | 'bank-transfer' | 'upi' | 'online'> = [
    'online', 'bank-transfer', 'upi', 'card', 'cash'
  ]

  const paymentData: Array<{ invoice: any; staff: any; index: number }> = []

  for (const invoice of createdInvoices) {
    const invoiceObj = typeof invoice === 'object' ? invoice : await payload.findByID({
      collection: 'fee-invoices',
      id: invoice,
      overrideAccess: true,
      depth: 1,
    })

    if (!invoiceObj || invoiceObj.balance === invoiceObj.total) continue // Skip if no payment made

    const batch = batches.find((b: any) => {
      const enrollment = typeof invoiceObj.enrollment === 'object' ? invoiceObj.enrollment : enrollments.find((e: any) => e.id === invoiceObj.enrollment)
      if (!enrollment) return false
      const eBatch = typeof enrollment.batch === 'object' ? enrollment.batch.id : enrollment.batch
      return b.id === eBatch
    })

    const staff = staffProfiles.find((sp: any) => {
      const spInstitute = typeof sp.institute === 'object' ? sp.institute.id : sp.institute
      const batchInstitute = batch && (typeof batch.institute === 'object' ? batch.institute.id : batch.institute)
      return spInstitute === batchInstitute
    }) || staffProfiles[0]

    if (staff) {
      paymentData.push({ invoice: invoiceObj, staff, index: paymentData.length })
    }
  }

  const createdPayments = await processBatch(
    paymentData,
    async (data, idx) => {
      const { invoice, staff } = data
      
      const paidAmount = invoice.total - invoice.balance
      const trackCode = invoice.feeStructure?.track?.code || 'TRACK'
      const receiptNumber = `PAY-${trackCode}-2025-${String(idx + 1).padStart(4, '0')}`

      const paymentDate = new Date(invoice.issueDate)
      paymentDate.setDate(paymentDate.getDate() + 2 + (idx % 5))

      return await ensureDocument({
        collection: 'fee-payments',
        data: {
          receiptNumber,
          invoice: invoice.id,
          amount: paidAmount,
          paymentDate: paymentDate.toISOString().split('T')[0],
          method: paymentMethods[idx % paymentMethods.length],
          status: 'completed',
          reference: `TXN-${100000 + idx}`,
          receivedBy: staff.id,
        },
        where: { receiptNumber: { equals: receiptNumber } },
      })
    },
    10,
    'fee payments',
  )

  console.log(`✅ Created ${createdPayments.length} fee payments`)

  // ============================================
  // 7. CREATE FINANCIAL AID RECORDS
  // ============================================
  console.log('\n🎓 Creating financial aid records...')

  const aidTypes: Array<'scholarship' | 'discount' | 'grant' | 'loan'> = ['scholarship', 'discount', 'grant']
  const aidNames = [
    'Merit Scholarship',
    'Need-Based Grant',
    'Early Bird Discount',
    'Academic Excellence Scholarship',
    'Financial Hardship Grant',
  ]

  const financialAidData: Array<{ student: any; batch: any; index: number }> = []

  // Create financial aid for about 15% of students
  const studentsForAid = students.slice(0, Math.floor(students.length * 0.15))
  
  for (let i = 0; i < studentsForAid.length; i++) {
    const student = studentsForAid[i]
    const enrollment = enrollments.find((e: any) => {
      const eStudent = typeof e.student === 'object' ? e.student.id : e.student
      return eStudent === student.id
    })

    if (!enrollment) continue

    const batch = batches.find((b: any) => 
      typeof enrollment.batch === 'object' ? b.id === enrollment.batch.id : b.id === enrollment.batch
    )

    if (batch) {
      financialAidData.push({ student, batch, index: i })
    }
  }

  const createdFinancialAid = await processBatch(
    financialAidData,
    async (data, idx) => {
      const { student, batch } = data
      
      const aidAmounts = [10000, 15000, 20000, 25000, 30000, 5000]
      const amount = aidAmounts[idx % aidAmounts.length]
      const type = aidTypes[idx % aidTypes.length]
      const statuses: Array<'approved' | 'pending' | 'revoked'> = ['approved', 'approved', 'pending']
      const status = statuses[idx % statuses.length]

      const effectiveFrom = batch.startDate || new Date().toISOString().split('T')[0]
      const effectiveTo = batch.endDate ? new Date(batch.endDate).toISOString().split('T')[0] : undefined

      return await ensureDocument({
        collection: 'financial-aid',
        data: {
          name: `${aidNames[idx % aidNames.length]} - ${student.displayName || `Student ${idx + 1}`}`,
          type,
          student: student.id,
          batch: batch.id,
          amount,
          effectiveFrom,
          effectiveTo,
          status,
          conditions: status === 'approved' ? 'Maintain attendance above 85% and complete all assignments.' : undefined,
        },
        where: {
          name: { equals: `${aidNames[idx % aidNames.length]} - ${student.displayName || `Student ${idx + 1}`}` },
        },
      })
    },
    10,
    'financial aid',
  )

  console.log(`✅ Created ${createdFinancialAid.length} financial aid records`)

  // ============================================
  // SUMMARY
  // ============================================
  console.log('\n' + '='.repeat(50))
  console.log('✅ Enrollment Data Seed Complete!')
  console.log('='.repeat(50))
  console.log(`📊 Summary:`)
  console.log(`   - Class Sessions: ${allSessions.length} total`)
  console.log(`   - Attendance Records: ${createdAttendance.length} created`)
  console.log(`   - Leave Requests: ${createdLeaves.length} created`)
  console.log(`   - Fee Structures: ${createdFeeStructures.length} created`)
  console.log(`   - Fee Invoices: ${createdInvoices.length} created`)
  console.log(`   - Fee Payments: ${createdPayments.length} created`)
  console.log(`   - Financial Aid: ${createdFinancialAid.length} created`)
  console.log('='.repeat(50))
  
  process.exit(0)
}

seedEnrollmentData().catch((error) => {
  console.error('❌ Failed to seed enrollment data:', error)
  if (error?.data) {
    console.error('Details:', JSON.stringify(error.data, null, 2))
  }
  process.exit(1)
})

