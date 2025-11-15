'use client'

import { AdminFilterProvider } from '@/lib/admin'
import EventPlannerView from '@/components/custom/events/EventPlannerView'

const EventPlannerPage = () => (
  <AdminFilterProvider>
    <EventPlannerView />
  </AdminFilterProvider>
)

export default EventPlannerPage


