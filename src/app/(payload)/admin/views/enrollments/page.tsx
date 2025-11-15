'use client'

import { EnrollmentPipelineView } from '@/components/custom'
import { AdminFilterProvider } from '@/lib/admin'

const EnrollmentPipelinePage = () => (
  <AdminFilterProvider>
    <EnrollmentPipelineView />
  </AdminFilterProvider>
)

export default EnrollmentPipelinePage


