'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'

import { Banner, Gutter, Pill } from '@payloadcms/ui'

import type { StudentProfile } from '@/payload-types'
import FilterToolbar from '@/components/admin/FilterToolbar'
import { AdminFilterProvider, useAdminFetch, useAdminFilters } from '@/lib/admin'

type StudentsResponse = {
  docs?: StudentProfile[]
}

const StudentViewLandingContent = () => {
  const defaultHeaders = useMemo(() => ({ accept: 'application/json' }), [])
  const fetchJSON = useAdminFetch({ baseUrl: '/api', defaultHeaders })
  const { state: filters } = useAdminFilters()

  const [students, setStudents] = useState<StudentProfile[]>([])
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true
    const load = async () => {
      setStatus('loading')
      setError(null)

      const params = new URLSearchParams()
      params.set('limit', '50')
      params.set('depth', '1')
      if (filters.instituteId) params.set('where[institute][equals]', String(filters.instituteId))
      if (filters.branchId) params.set('where[branch][equals]', String(filters.branchId))
      if (filters.batchId) params.set('where[batch][equals]', String(filters.batchId))
      if (filters.classGroupId) {
        // Filter by class group through enrollments - this is a simplified approach
        // In a real scenario, you might need a more complex query
      }

      try {
        const response = await fetchJSON<StudentsResponse>(`/student-profiles?${params.toString()}`)
        if (!mounted) return
        setStudents(response.docs ?? [])
        setStatus('success')
      } catch (err) {
        if (!mounted) return
        // Suppress AbortError - it's expected when component unmounts or filters change
        if (err instanceof Error && err.name === 'AbortError') {
          return
        }
        console.error(err)
        setError(err instanceof Error ? err.message : 'Failed to load students')
        setStatus('error')
      }
    }
    void load()
    return () => {
      mounted = false
    }
  }, [fetchJSON, filters.instituteId, filters.branchId, filters.batchId, filters.classGroupId])

  return (
    <Gutter>
      <div style={{ paddingBlock: '2rem', display: 'grid', gap: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', margin: 0 }}>Student 360 Hub</h1>
          <p style={{ color: 'var(--theme-text-400)', fontSize: '0.95rem' }}>
            Select a student below to open their 360° view. Use the filters to narrow the directory.
          </p>
        </div>

        <FilterToolbar />

        {status === 'loading' && <Banner type="default">Loading students…</Banner>}
        {status === 'error' && error && <Banner type="error">{error}</Banner>}

        {status === 'success' && (
          <>
            {students.length === 0 ? (
              <div
                style={{
                  border: '1px dashed var(--theme-border-color)',
                  borderRadius: 'var(--style-radius-m)',
                  padding: '2rem',
                  background: 'var(--theme-elevation-50)',
                  textAlign: 'center',
                  color: 'var(--theme-text-400)',
                }}
              >
                <p style={{ margin: 0, marginBottom: '1rem' }}>No students found matching the current filters.</p>
                <Link
                  href="/admin/collections/student-profiles"
                  style={{
                    padding: '0.5rem 1rem',
                    background: 'var(--theme-elevation-100)',
                    border: '1px solid var(--theme-border-color)',
                    borderRadius: 'var(--style-radius-s)',
                    color: 'var(--theme-text-500)',
                    textDecoration: 'none',
                    fontWeight: 600,
                    fontSize: '0.9rem',
                    display: 'inline-block',
                  }}
                >
                  View All Students →
                </Link>
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                  gap: '1rem',
                }}
              >
                {students.map((student) => {
                  const studentName = student.displayName ?? student.admissionNumber ?? 'Student'
                  const instituteName =
                    typeof student.institute === 'object' ? student.institute?.name : '—'
                  const batchName = typeof student.batch === 'object' ? student.batch?.name : '—'

                  return (
                    <Link
                      key={student.id}
                      href={`/admin/views/students/${student.id}`}
                      style={{
                        background: 'var(--theme-elevation-100)',
                        border: '1px solid var(--theme-border-color)',
                        borderRadius: 'var(--style-radius-m)',
                        padding: '1rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.75rem',
                        textDecoration: 'none',
                        color: 'inherit',
                        transition: 'all 0.2s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'var(--theme-elevation-200)'
                        e.currentTarget.style.transform = 'translateY(-2px)'
                        e.currentTarget.style.boxShadow = 'var(--theme-elevation-300)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'var(--theme-elevation-100)'
                        e.currentTarget.style.transform = 'translateY(0)'
                        e.currentTarget.style.boxShadow = 'none'
                      }}
                    >
                      <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>
                        {studentName}
                      </div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--theme-text-400)' }}>
                        {student.admissionNumber && (
                          <div>Admission: {student.admissionNumber}</div>
                        )}
                        {instituteName !== '—' && <div>Institute: {instituteName}</div>}
                        {batchName !== '—' && <div>Batch: {batchName}</div>}
                      </div>
                      {student.status && (
                        <>
                          {/* Pill style prop not in types but works at runtime */}
                          <Pill
                            size="small"
                            {...({
                              style: {
                                alignSelf: 'flex-start',
                                background:
                                  student.status === 'enrolled'
                                    ? 'var(--theme-success-400)'
                                    : student.status === 'graduated'
                                    ? 'var(--theme-success-300)'
                                    : student.status === 'dropped'
                                    ? 'var(--theme-danger-400)'
                                    : 'var(--theme-text-400)',
                                color: '#fff',
                              },
                            } as any)}
                          >
                            {student.status}
                          </Pill>
                        </>
                      )}
                      <div
                        style={{
                          fontSize: '0.75rem',
                          color: 'var(--theme-text-300)',
                          marginTop: 'auto',
                          paddingTop: '0.5rem',
                          borderTop: '1px solid var(--theme-border-color)',
                        }}
                      >
                        Click to view 360° profile →
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingTop: '1rem',
                borderTop: '1px solid var(--theme-border-color)',
              }}
            >
              <span style={{ fontSize: '0.85rem', color: 'var(--theme-text-400)' }}>
                Showing {students.length} student{students.length !== 1 ? 's' : ''}
              </span>
              <Link
                href="/admin/collections/student-profiles"
                style={{
                  padding: '0.5rem 1rem',
                  background: 'var(--theme-elevation-100)',
                  border: '1px solid var(--theme-border-color)',
                  borderRadius: 'var(--style-radius-s)',
                  color: 'var(--theme-text-500)',
                  textDecoration: 'none',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                }}
              >
                View All in Collection →
              </Link>
            </div>
          </>
        )}
      </div>
    </Gutter>
  )
}

const StudentViewLandingPage = () => (
  <AdminFilterProvider>
    <StudentViewLandingContent />
  </AdminFilterProvider>
)

export default StudentViewLandingPage
