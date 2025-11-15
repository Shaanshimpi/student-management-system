'use client'

import { use } from 'react'
import { notFound } from 'next/navigation'

import { Student360View } from '@/components/custom'
import { AdminFilterProvider } from '@/lib/admin'

type PageProps = {
  params: Promise<{
    id?: string
  }>
}

const Student360Route = ({ params }: PageProps) => {
  const { id } = use(params)
  const idParam = id ?? ''
  const studentId = Number(idParam)

  if (!Number.isFinite(studentId) || studentId <= 0) {
    notFound()
  }

  return (
    <AdminFilterProvider>
      <Student360View studentId={studentId} />
    </AdminFilterProvider>
  )
}

export default Student360Route

