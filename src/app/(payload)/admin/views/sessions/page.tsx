'use client'

import { SessionCalendarView } from '@/components/custom'
import { AdminFilterProvider } from '@/lib/admin'

const SessionCalendarPage = () => (
  <AdminFilterProvider>
    <SessionCalendarView />
  </AdminFilterProvider>
)

export default SessionCalendarPage

