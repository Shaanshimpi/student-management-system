'use client'

import { AdminFilterProvider } from '@/lib/admin'
import AnnouncementStudioView from '@/components/custom/announcements/AnnouncementStudioView'

const AnnouncementStudioPage = () => (
  <AdminFilterProvider>
    <AnnouncementStudioView />
  </AdminFilterProvider>
)

export default AnnouncementStudioPage


