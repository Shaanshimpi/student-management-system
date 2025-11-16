'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState, type CSSProperties } from 'react'

import { Banner, Gutter, Pill } from '@payloadcms/ui'

import type { Enrollment } from '@/payload-types'
import { useAdminFetch, useAdminFilters } from '@/lib/admin'

type EnrollmentsResponse = {
  docs?: Enrollment[]
}

const kanbanStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(4, 1fr)',
  gap: '1.5rem',
  alignItems: 'flex-start',
}

const columnStyle: CSSProperties = {
  background: 'var(--theme-elevation-50)',
  border: '1px solid var(--theme-border-color)',
  borderRadius: 'var(--style-radius-m)',
  padding: '1rem',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.75rem',
  minHeight: '400px',
}

const columnHeaderStyle: CSSProperties = {
  fontSize: '0.9rem',
  fontWeight: 600,
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  color: 'var(--theme-text-500)',
  paddingBottom: '0.75rem',
  borderBottom: '1px solid var(--theme-border-color)',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
}

const cardStyle: CSSProperties = {
  background: 'var(--theme-elevation-100)',
  border: '1px solid var(--theme-border-color)',
  borderRadius: 'var(--style-radius-s)',
  padding: '0.75rem',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5rem',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
}

const cardHoverStyle: CSSProperties = {
  ...cardStyle,
  boxShadow: 'var(--theme-elevation-200)',
  transform: 'translateY(-2px)',
}

const subtleTextStyle: CSSProperties = {
  color: 'var(--theme-text-400)',
  fontSize: '0.85rem',
}

const labelStyle: CSSProperties = {
  fontSize: '0.75rem',
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  color: 'var(--theme-text-300)',
}

const statusColors: Record<string, string> = {
  pending: 'var(--theme-warning-400)',
  active: 'var(--theme-success-400)',
  completed: 'var(--theme-text-400)',
  dropped: 'var(--theme-danger-400)',
}

const EnrollmentPipelineView = () => {
  const defaultHeaders = useMemo(() => ({ accept: 'application/json' }), [])
  const fetchJSON = useAdminFetch({ baseUrl: '/api', defaultHeaders })
  const { state: filters } = useAdminFilters()

  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true
    const load = async () => {
      setStatus('loading')
      setError(null)

      const params = new URLSearchParams()
      params.set('depth', '2')
      params.set('limit', '200')
      if (filters.batchId) params.set('where[batch][equals]', String(filters.batchId))
      if (filters.trackId) params.set('where[track][equals]', String(filters.trackId))
      if (filters.branchId) params.set('where[student.branch][equals]', String(filters.branchId))

      try {
        const response = await fetchJSON<EnrollmentsResponse>(`/enrollments?${params.toString()}`)
        if (!mounted) return
        setEnrollments(response.docs ?? [])
        setStatus('success')
      } catch (err) {
        if (!mounted) return
        // Suppress AbortError - it's expected when component unmounts or filters change
        if (err instanceof Error && err.name === 'AbortError') {
          return
        }
        console.error(err)
        setError(err instanceof Error ? err.message : 'Failed to load enrollments')
        setStatus('error')
      }
    }
    void load()
    return () => {
      mounted = false
    }
  }, [fetchJSON, filters.batchId, filters.branchId, filters.trackId])

  const groupedByStatus = useMemo(() => {
    const groups: Record<string, Enrollment[]> = {
      pending: [],
      active: [],
      completed: [],
      dropped: [],
    }
    enrollments.forEach((enrollment) => {
      const statusKey = (enrollment.status as string) || 'pending'
      if (groups[statusKey]) {
        groups[statusKey].push(enrollment)
      }
    })
    return groups
  }, [enrollments])

  const viewHref = '/admin/collections/enrollments'

  return (
    <Gutter className="enrollment-pipeline-view">
      <div style={{ paddingBlock: '2rem', display: 'grid', gap: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1.5rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', margin: 0 }}>Enrollment Pipeline</h1>
            <p style={subtleTextStyle}>
              Kanban board view of enrollments by status. Drag cards between columns to update status (coming soon).
              Filters from the toolbar are applied automatically.
            </p>
          </div>
          <Link
            href={viewHref}
            style={{
              padding: '0.5rem 1rem',
              background: 'var(--theme-elevation-100)',
              border: '1px solid var(--theme-border-color)',
              borderRadius: 'var(--style-radius-s)',
              color: 'var(--theme-text-500)',
              textDecoration: 'none',
              fontWeight: 600,
              fontSize: '0.9rem',
              whiteSpace: 'nowrap',
            }}
          >
            Open Standard View
          </Link>
        </div>

        {status === 'loading' && <Banner type="default">Loading enrollments…</Banner>}
        {status === 'error' && error && <Banner type="error">{error}</Banner>}

        {status === 'success' && (
          <div style={kanbanStyle}>
            {(['pending', 'active', 'completed', 'dropped'] as const).map((statusKey) => (
              <div key={statusKey} style={columnStyle}>
                <div style={columnHeaderStyle}>
                  <span>{statusKey.charAt(0).toUpperCase() + statusKey.slice(1)}</span>
                  {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                  <Pill
                    size="small"
                    {...({
                      style: {
                        background: statusColors[statusKey],
                        color: '#fff',
                      },
                    } as any)}
                  >
                    {groupedByStatus[statusKey]?.length ?? 0}
                  </Pill>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', flex: 1 }}>
                  {groupedByStatus[statusKey]?.map((enrollment) => {
                    const studentName =
                      typeof enrollment.student === 'object'
                        ? enrollment.student?.displayName ?? enrollment.student?.admissionNumber ?? 'Student'
                        : 'Student'
                    const batchName =
                      typeof enrollment.batch === 'object' ? enrollment.batch?.name : enrollment.batch ?? '—'
                    const trackName =
                      typeof enrollment.track === 'object' ? enrollment.track?.name : enrollment.track ?? '—'

                    return (
                      <Link
                        key={enrollment.id}
                        href={`/admin/collections/enrollments/${enrollment.id}`}
                        style={cardStyle}
                        onMouseEnter={(e) => {
                          Object.assign(e.currentTarget.style, cardHoverStyle)
                        }}
                        onMouseLeave={(e) => {
                          Object.assign(e.currentTarget.style, cardStyle)
                        }}
                      >
                        <div style={{ fontWeight: 600, color: 'var(--theme-text-500)' }}>
                          {enrollment.enrollmentNumber ?? 'Enrollment'}
                        </div>
                        <div style={subtleTextStyle}>
                          <div>{studentName}</div>
                          <div style={{ marginTop: '0.25rem' }}>
                            Batch: {batchName} {trackName ? `· Track: ${trackName}` : ''}
                          </div>
                          {enrollment.source && (
                            <div style={{ marginTop: '0.25rem', fontSize: '0.75rem' }}>
                              Source: {enrollment.source}
                            </div>
                          )}
                        </div>
                        {enrollment.notes && (
                          <div
                            style={{
                              fontSize: '0.75rem',
                              color: 'var(--theme-text-300)',
                              fontStyle: 'italic',
                              marginTop: '0.25rem',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                            title={enrollment.notes}
                          >
                            {enrollment.notes}
                          </div>
                        )}
                        {enrollment.joinedOn && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--theme-text-300)', marginTop: '0.25rem' }}>
                            Joined: {new Date(enrollment.joinedOn).toLocaleDateString()}
                          </div>
                        )}
                      </Link>
                    )
                  })}
                  {(!groupedByStatus[statusKey] || groupedByStatus[statusKey].length === 0) && (
                    <div
                      style={{
                        color: 'var(--theme-text-300)',
                        fontSize: '0.85rem',
                        textAlign: 'center',
                        padding: '2rem 1rem',
                        fontStyle: 'italic',
                      }}
                    >
                      No enrollments
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Gutter>
  )
}

export default EnrollmentPipelineView


