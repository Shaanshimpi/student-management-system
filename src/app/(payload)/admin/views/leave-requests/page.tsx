'use client'

import { AdminFilterProvider } from '@/lib/admin'
import LeaveRequestWorkflowView from '@/components/custom/leave-requests/LeaveRequestWorkflowView'

const LeaveRequestWorkflowPage = () => (
  <AdminFilterProvider>
    <LeaveRequestWorkflowView />
  </AdminFilterProvider>
)

export default LeaveRequestWorkflowPage


