'use client'

import { AdminFilterProvider } from '@/lib/admin'
import NotificationRunLogView from '@/components/custom/notifications/NotificationRunLogView'

const NotificationRunLogPage = () => (
  <AdminFilterProvider>
    <NotificationRunLogView />
  </AdminFilterProvider>
)

export default NotificationRunLogPage


