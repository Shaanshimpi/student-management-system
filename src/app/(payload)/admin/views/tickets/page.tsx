'use client'

import { AdminFilterProvider } from '@/lib/admin'
import SupportDeskView from '@/components/custom/tickets/SupportDeskView'

const SupportDeskPage = () => (
  <AdminFilterProvider>
    <SupportDeskView />
  </AdminFilterProvider>
)

export default SupportDeskPage


