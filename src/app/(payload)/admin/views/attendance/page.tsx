'use client'

import { AdminFilterProvider } from '@/lib/admin'
import AttendanceHeatmapView from '@/components/custom/attendance/AttendanceHeatmapView'

const AttendanceHeatmapPage = () => (
  <AdminFilterProvider>
    <AttendanceHeatmapView />
  </AdminFilterProvider>
)

export default AttendanceHeatmapPage


