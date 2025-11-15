/**
 * Script to update displayName for all existing student profiles
 * This will recompute displayName from user profiles for all students
 * Run with: npx tsx scripts/update-student-display-names.ts
 */

import 'dotenv/config'
import payload from 'payload'
import config from '../src/payload.config'

const looksLikeId = (str: string | null | undefined): boolean => {
  if (!str || typeof str !== 'string') return false
  const idPattern = /^[A-Z]{2,3}-[A-Z]{2,3}-\d{4}-\d{3,}$/i
  return idPattern.test(str.trim())
}

const deriveNameFromUser = (userDoc: any): string | undefined => {
  if (!userDoc || typeof userDoc !== 'object') return undefined

  // First priority: displayName (if it's not an email)
  const displayName = typeof userDoc.displayName === 'string' && userDoc.displayName.trim()
    ? userDoc.displayName.trim()
    : undefined

  if (displayName && !displayName.includes('@')) {
    return displayName
  }

  // Second priority: firstName + lastName
  const fullName = `${userDoc.firstName ?? ''} ${userDoc.lastName ?? ''}`.trim()
  if (fullName) {
    return fullName
  }

  return undefined
}

async function updateStudentDisplayNames() {
  console.log('🔄 Starting student displayName update...')

  try {
    await payload.init({ config })

    // Fetch all student profiles
    const students = await payload.find({
      collection: 'student-profiles',
      limit: 10000,
      depth: 1, // Include user relationship
      overrideAccess: true,
    })

    console.log(`📊 Found ${students.docs.length} student profiles`)

    let updated = 0
    let skipped = 0
    let errors = 0

    for (const student of students.docs) {
      try {
        const currentDisplayName = student.displayName
        const shouldUpdate = 
          !currentDisplayName || 
          currentDisplayName === student.admissionNumber ||
          looksLikeId(currentDisplayName)

        if (!shouldUpdate) {
          skipped++
          continue
        }

        // Try to get name from user
        let newDisplayName: string | undefined

        if (student.user) {
          const userId = typeof student.user === 'object' ? student.user.id : student.user
          if (userId) {
            try {
              const userDoc = await payload.findByID({
                collection: 'users',
                id: userId,
                depth: 0,
              })
              newDisplayName = deriveNameFromUser(userDoc)
            } catch (err) {
              console.warn(`⚠️  Could not fetch user ${userId} for student ${student.id}:`, err)
            }
          }
        }

        // Only update if we have a valid name (not email, not ID)
        if (newDisplayName && newDisplayName.trim() !== '' && !newDisplayName.includes('@')) {
          await payload.update({
            collection: 'student-profiles',
            id: student.id,
            data: {
              displayName: newDisplayName.trim(),
            },
            overrideAccess: true,
          })
          console.log(`✅ Updated student ${student.id}: "${currentDisplayName}" → "${newDisplayName}"`)
          updated++
        } else {
          console.log(`⏭️  Skipped student ${student.id}: No valid name found (current: "${currentDisplayName}")`)
          skipped++
        }
      } catch (err) {
        console.error(`❌ Error updating student ${student.id}:`, err)
        errors++
      }
    }

    console.log('\n📈 Summary:')
    console.log(`   ✅ Updated: ${updated}`)
    console.log(`   ⏭️  Skipped: ${skipped}`)
    console.log(`   ❌ Errors: ${errors}`)
    console.log('\n✨ Update complete!')

    process.exit(0)
  } catch (error) {
    console.error('❌ Fatal error:', error)
    process.exit(1)
  }
}

// Run the script
updateStudentDisplayNames()

