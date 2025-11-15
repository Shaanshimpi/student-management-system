import 'dotenv/config'
import payload from 'payload'
import config from '../src/payload.config'

/**
 * Seed file to add more enrollments
 * This script creates approximately 80 enrollments by:
 * 1. Finding existing students, batches, tracks, and classGroups
 * 2. Creating enrollments for students who don't have them
 * 3. Ensuring we have at least 80 enrollments total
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

const seedEnrollments = async () => {
  await payload.init({ config })

  console.log('🚀 Starting enrollment seed...')

  // Fetch existing data
  console.log('📋 Fetching existing data...')
  
  const [studentsResult, batchesResult, tracksResult, classGroupsResult, existingEnrollmentsResult] = await Promise.all([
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
      collection: 'enrollments',
      limit: 1000,
      overrideAccess: true,
      depth: 1,
    }),
  ])

  const students = studentsResult.docs || []
  const batches = batchesResult.docs || []
  const tracks = tracksResult.docs || []
  const classGroups = classGroupsResult.docs || []
  const existingEnrollments = existingEnrollmentsResult.docs || []

  console.log(`📊 Found:`)
  console.log(`   - ${students.length} students`)
  console.log(`   - ${batches.length} batches`)
  console.log(`   - ${tracks.length} tracks`)
  console.log(`   - ${classGroups.length} class groups`)
  console.log(`   - ${existingEnrollments.length} existing enrollments`)

  if (batches.length === 0) {
    console.error('❌ No batches found. Please run the main seed file first.')
    process.exit(1)
  }

  // If we don't have enough students, create more
  const targetEnrollments = 80
  const studentsNeeded = Math.max(targetEnrollments, 80) // At least 80 students
  const studentsToCreate = Math.max(0, studentsNeeded - students.length)

  if (studentsToCreate > 0) {
    console.log(`\n👥 Creating ${studentsToCreate} new students...`)
    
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

    // Get institutes and branches
    const institutesResult = await payload.find({
      collection: 'institutes',
      limit: 100,
      overrideAccess: true,
      depth: 1,
    })
    const institutes = institutesResult.docs || []
    const branchesResult = await payload.find({
      collection: 'branches',
      limit: 100,
      overrideAccess: true,
      depth: 1,
    })
    const allBranches = branchesResult.docs || []

    const newStudents = await processBatch(
      Array.from({ length: studentsToCreate }, (_, i) => i),
      async (studentIndex, idx) => {
        const globalIndex = students.length + idx
        const batch = batches[idx % batches.length]
        const institute = institutes.find((inst: any) => 
          typeof batch.institute === 'object' ? inst.id === batch.institute.id : inst.id === batch.institute
        ) || institutes[0]
        
        const instituteBranches = allBranches.filter((b: any) => 
          typeof b.institute === 'object' ? b.institute.id === institute.id : b.institute === institute.id
        )
        const branch = instituteBranches[0] || allBranches[0]

        if (!institute || !batch) {
          return null
        }

        // Create user
        const studentUser = await ensureDocument({
          collection: 'users',
          data: {
            email: `student-enroll${globalIndex + 1}@codehub.school`,
            password: 'Student123!',
            firstName: firstNames[globalIndex % firstNames.length],
            lastName: lastNames[globalIndex % lastNames.length],
            systemRole: 'student',
            institutes: [institute.id],
            branches: branch ? [branch.id] : [],
            batches: [batch.id],
            isActive: true,
          },
          where: { email: { equals: `student-enroll${globalIndex + 1}@codehub.school` } },
        })

        // Create student profile
        const batchCode = batch.name ? batch.name.substring(0, 2).toUpperCase().replace(/\s/g, '') : 'EN'
        const admissionNumber = `CH-${batchCode}-2025-${String(globalIndex + 1).padStart(4, '0')}`
        
        const studentProfile = await ensureDocument({
          collection: 'student-profiles',
          data: {
            user: studentUser.id,
            institute: institute.id,
            branch: branch?.id || null,
            batch: batch.id,
            status: 'enrolled',
            admissionNumber,
            enrollmentDate: batch.startDate || new Date().toISOString().split('T')[0],
            emergencyContacts: [
              {
                name: `${lastNames[(globalIndex + 1) % lastNames.length]} ${firstNames[(globalIndex + 1) % firstNames.length]}`,
                phone: `+91-${9000000000 + globalIndex}`,
                relation: globalIndex % 2 === 0 ? 'Father' : 'Mother',
              },
            ],
          },
          where: { admissionNumber: { equals: admissionNumber } },
        })

        return studentProfile
      },
      10,
      'students',
    )

    // Filter out nulls and add to students array
    const validNewStudents = newStudents.filter((s: any) => s !== null)
    students.push(...validNewStudents)
    console.log(`✅ Created ${validNewStudents.length} new students`)
  }

  // Get students who already have enrollments
  const studentsWithEnrollments = new Set(
    existingEnrollments.map((e: any) => 
      typeof e.student === 'object' ? e.student.id : e.student
    )
  )

  // Filter students without enrollments
  const studentsWithoutEnrollments = students.filter((s: any) => 
    !studentsWithEnrollments.has(s.id)
  )

  console.log(`\n📝 Students without enrollments: ${studentsWithoutEnrollments.length}`)
  console.log(`📝 Target: Create enrollments to reach ~80 total`)

  // Calculate how many enrollments we need to create
  const enrollmentsNeeded = Math.max(0, targetEnrollments - existingEnrollments.length)
  
  console.log(`📝 Need to create: ${enrollmentsNeeded} enrollments`)

  // Prepare enrollment data
  const enrollmentData: Array<{
    student: any
    batch: any
    track: any
    classGroup: any
    index: number
  }> = []

  // First, create enrollments for students without any
  for (const student of studentsWithoutEnrollments) {
    const studentBatch = batches.find((b: any) => 
      student.batch && (typeof student.batch === 'object' ? b.id === student.batch.id : b.id === student.batch)
    ) || batches[0]

    if (!studentBatch) continue

    // Find a track for this batch's institute
    const track = tracks.find((t: any) => 
      typeof studentBatch.institute === 'object' 
        ? t.institute === studentBatch.institute.id 
        : t.institute === studentBatch.institute
    ) || tracks[0]

    // Find a class group for this batch and track
    const classGroup = classGroups.find((cg: any) => {
      const cgBatch = typeof cg.batch === 'object' ? cg.batch.id : cg.batch
      const cgTrack = typeof cg.track === 'object' ? cg.track.id : cg.track
      return cgBatch === studentBatch.id && (track ? cgTrack === track.id : true)
    }) || classGroups.find((cg: any) => {
      const cgBatch = typeof cg.batch === 'object' ? cg.batch.id : cg.batch
      return cgBatch === studentBatch.id
    }) || classGroups[0]

    if (studentBatch && track && classGroup) {
      enrollmentData.push({
        student,
        batch: studentBatch,
        track,
        classGroup,
        index: enrollmentData.length,
      })
    }
  }

  // If we still need more enrollments, create additional ones for existing students
  // (some students might have multiple enrollments in different batches)
  if (enrollmentData.length < enrollmentsNeeded && students.length > 0) {
    const additionalNeeded = enrollmentsNeeded - enrollmentData.length
    console.log(`\n📝 Creating ${additionalNeeded} additional enrollments for existing students...`)

    // Create enrollments across different batches for the same students
    let additionalCount = 0
    let batchIndex = 0
    let studentIndex = 0

    while (additionalCount < additionalNeeded && batches.length > 0) {
      // Cycle through students
      const student = students[studentIndex % students.length]
      studentIndex++

      // Cycle through batches (use different batches to avoid duplicates)
      const studentBatch = batches[batchIndex % batches.length]
      batchIndex++

      if (!studentBatch) continue

      // Find a track for this batch's institute
      const track = tracks.find((t: any) => 
        typeof studentBatch.institute === 'object' 
          ? t.institute === studentBatch.institute.id 
          : t.institute === studentBatch.institute
      ) || tracks[0]

      // Find a class group for this batch and track
      const classGroup = classGroups.find((cg: any) => {
        const cgBatch = typeof cg.batch === 'object' ? cg.batch.id : cg.batch
        const cgTrack = typeof cg.track === 'object' ? cg.track.id : cg.track
        return cgBatch === studentBatch.id && (track ? cgTrack === track.id : true)
      }) || classGroups.find((cg: any) => {
        const cgBatch = typeof cg.batch === 'object' ? cg.batch.id : cg.batch
        return cgBatch === studentBatch.id
      }) || classGroups[0]

      if (studentBatch && track && classGroup) {
        // Check if this enrollment already exists
        const enrollmentExists = existingEnrollments.some((e: any) => {
          const eStudent = typeof e.student === 'object' ? e.student.id : e.student
          const eBatch = typeof e.batch === 'object' ? e.batch.id : e.batch
          return eStudent === student.id && eBatch === studentBatch.id
        })

        // Also check if we're about to create a duplicate in our enrollmentData
        const duplicateInData = enrollmentData.some((ed) => 
          ed.student.id === student.id && ed.batch.id === studentBatch.id
        )

        if (!enrollmentExists && !duplicateInData) {
          enrollmentData.push({
            student,
            batch: studentBatch,
            track,
            classGroup,
            index: enrollmentData.length,
          })
          additionalCount++
        }
      }

      // Safety check to avoid infinite loop
      if (batchIndex > batches.length * 10) {
        console.warn('⚠️  Reached maximum batch iterations. Stopping to avoid infinite loop.')
        break
      }
    }
  }

  if (enrollmentData.length === 0) {
    console.log('✅ All students already have enrollments. No new enrollments needed.')
    process.exit(0)
  }

  console.log(`\n📝 Creating ${enrollmentData.length} enrollments...`)

  const statuses: Array<'pending' | 'active' | 'completed' | 'dropped'> = ['pending', 'active', 'active', 'active', 'completed', 'dropped']
  const sources: Array<'website' | 'referral' | 'walkin' | 'agency'> = ['website', 'referral', 'walkin', 'agency']

  const createdEnrollments = await processBatch(
    enrollmentData,
    async (data, idx) => {
      const { student, batch, track, classGroup, index: i } = data
      
      // Generate unique enrollment number
      const batchCode = batch.name ? batch.name.substring(0, 2).toUpperCase().replace(/\s/g, '') : 'EN'
      const enrollmentNumber = `ENR-${batchCode}-2025-${String(existingEnrollments.length + i + 1).padStart(4, '0')}`
      
      const status = statuses[i % statuses.length]
      const source = sources[i % sources.length]
      
      // Calculate joined date (batch start date or a date around it)
      let joinedOn: string | undefined
      if (batch.startDate) {
        const startDate = new Date(batch.startDate)
        // Some enrollments might join a few days after batch start
        if (i % 5 === 0) {
          startDate.setDate(startDate.getDate() + (i % 7))
        }
        joinedOn = startDate.toISOString().split('T')[0]
      }

      const enrollment = await ensureDocument({
        collection: 'enrollments',
        data: {
          enrollmentNumber,
          student: student.id,
          batch: batch.id,
          track: track?.id || null,
          classGroup: classGroup?.id || null,
          status,
          joinedOn,
          source,
          notes: status === 'dropped' ? 'Student dropped from program.' : status === 'completed' ? 'Student successfully completed the program.' : undefined,
        },
        where: { enrollmentNumber: { equals: enrollmentNumber } },
      })

      return enrollment
    },
    10,
    'enrollments',
  )

  console.log(`\n✅ Successfully created ${createdEnrollments.length} enrollments!`)

  // Verify final count
  const finalCountResult = await payload.find({
    collection: 'enrollments',
    limit: 1,
    overrideAccess: true,
  })

  console.log(`\n📊 Total enrollments in database: ${finalCountResult.totalDocs || existingEnrollments.length + createdEnrollments.length}`)
  console.log(`✅ Enrollment seed complete!`)
  
  process.exit(0)
}

seedEnrollments().catch((error) => {
  console.error('❌ Failed to seed enrollments:', error)
  if (error?.data) {
    console.error('Details:', JSON.stringify(error.data, null, 2))
  }
  process.exit(1)
})

