'use client'

import { ClassGroupBoardView } from '@/components/custom'
import { AdminFilterProvider } from '@/lib/admin'

const ClassGroupBoardPage = () => (
  <AdminFilterProvider>
    <ClassGroupBoardView />
  </AdminFilterProvider>
)

export default ClassGroupBoardPage

