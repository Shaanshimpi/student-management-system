'use client'

import { AdminFilterProvider } from '@/lib/admin'
import MentorRosterView from '@/components/custom/mentors/MentorRosterView'

const MentorRosterPage = () => (
  <AdminFilterProvider>
    <MentorRosterView />
  </AdminFilterProvider>
)

export default MentorRosterPage


