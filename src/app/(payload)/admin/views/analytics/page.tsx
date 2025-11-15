'use client'

import { AdminFilterProvider } from '@/lib/admin'
import MetricsExplorerView from '@/components/custom/analytics/MetricsExplorerView'

const MetricsExplorerPage = () => (
  <AdminFilterProvider>
    <MetricsExplorerView />
  </AdminFilterProvider>
)

export default MetricsExplorerPage


