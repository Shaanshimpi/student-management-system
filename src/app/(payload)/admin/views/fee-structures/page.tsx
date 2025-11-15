'use client'

import { AdminFilterProvider } from '@/lib/admin'
import FeePlanComposerView from '@/components/custom/fee-structures/FeePlanComposerView'

const FeePlanComposerPage = () => (
  <AdminFilterProvider>
    <FeePlanComposerView />
  </AdminFilterProvider>
)

export default FeePlanComposerPage


