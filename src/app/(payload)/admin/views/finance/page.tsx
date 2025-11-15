'use client'

import { AdminFilterProvider } from '@/lib/admin'
import FinanceSnapshotView from '@/components/custom/finance/FinanceSnapshotView'

const FinanceSnapshotPage = () => (
  <AdminFilterProvider>
    <FinanceSnapshotView />
  </AdminFilterProvider>
)

export default FinanceSnapshotPage


