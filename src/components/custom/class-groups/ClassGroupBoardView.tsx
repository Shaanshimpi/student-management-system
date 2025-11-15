'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState, type CSSProperties } from 'react'

import { Banner, Gutter, Pill } from '@payloadcms/ui'

import type { ClassGroup } from '@/payload-types'
import { useAdminFetch, useAdminFilters } from '@/lib/admin'

type ClassGroupsResponse = {
  docs?: ClassGroup[]
}

const boardStyle: CSSProperties = {
  display: 'grid',
  gap: '1.25rem',
  gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
}

const cardStyle: CSSProperties = {
  background: 'var(--theme-elevation-100)',
  border: '1px solid var(--theme-border-color)',
  borderRadius: 'var(--style-radius-m)',
  padding: '1.25rem',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.75rem',
}

const labelStyle: CSSProperties = {
  fontSize: '0.75rem',
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  color: 'var(--theme-text-300)',
}

const valueStyle: CSSProperties = {
  fontSize: '1.1rem',
  fontWeight: 600,
  color: 'var(--theme-text-500)',
}

const subtleTextStyle: CSSProperties = {
  color: 'var(--theme-text-400)',
  fontSize: '0.85rem',
}

const getUtilization = (group: ClassGroup): number => {
  const capacity = group.capacity ?? 0
  const enrollmentCount =
    Array.isArray((group as any)?.enrollments?.docs)
      ? (group as any).enrollments.docs.length
      : Array.isArray((group as any)?.enrollments)
      ? (group as any).enrollments.length
      : 0
  if (!capacity) return 0
  return Math.min(1, enrollmentCount / capacity)
}

const ClassGroupBoardView = () => {
  const defaultHeaders = useMemo(() => ({ accept: 'application/json' }), [])
  const fetchJSON = useAdminFetch({ baseUrl: '/api', defaultHeaders })
  const { state: filters } = useAdminFilters()

  const [classGroups, setClassGroups] = useState<ClassGroup[]>([])
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true
    const load = async () => {
      setStatus('loading')
      setError(null)

      const params = new URLSearchParams()
      params.set('depth', '1')
      params.set('limit', '100')
      if (filters.trackId) params.set('where[track][equals]', String(filters.trackId))
      if (filters.batchId) params.set('where[batch][equals]', String(filters.batchId))
      if (filters.branchId) params.set('where[branch][equals]', String(filters.branchId))

      try {
        const response = await fetchJSON<ClassGroupsResponse>(`/class-groups?${params.toString()}`)
        if (!mounted) return
        setClassGroups(response.docs ?? [])
        setStatus('success')
      } catch (err) {
        if (!mounted) return
        // Suppress AbortError - it's expected when component unmounts or filters change
        if (err instanceof Error && err.name === 'AbortError') {
          return
        }
        console.error(err)
        setError(err instanceof Error ? err.message : 'Failed to load class groups')
        setStatus('error')
      }
    }
    void load()
    return () => {
      mounted = false
    }
  }, [fetchJSON, filters.batchId, filters.branchId, filters.trackId])

  const viewHref = '/admin/collections/class-groups'

  const board = useMemo(
    () =>
      classGroups.map((group) => ({
        group,
        mentorLabel:
          Array.isArray(group.mentors) && group.mentors.length > 0
            ? group.mentors
                .map((mentor) =>
                  typeof mentor === 'object'
                    ? mentor.user && typeof mentor.user === 'object'
                      ? mentor.user.displayName ?? mentor.user.email
                      : mentor.id
                    : mentor,
                )
                .join(', ')
            : 'Unassigned',
        utilization: getUtilization(group),
      })),
    [classGroups],
  )

  return (
    <Gutter className="class-group-board">
      <div style={{ paddingBlock: '2rem', display: 'grid', gap: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1.5rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', margin: 0 }}>Class Group Board</h1>
            <p style={subtleTextStyle}>
              Capacity, schedule mode, and mentor assignments at a glance. Track, batch, and branch filters are applied automatically.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <Link
              href="/admin/views/attendance"
              style={{
                padding: '0.5rem 1rem',
                background: 'var(--theme-success-500)',
                color: '#fff',
                border: 'none',
                borderRadius: 'var(--style-radius-s)',
                textDecoration: 'none',
                fontWeight: 600,
                fontSize: '0.9rem',
              }}
            >
              View Attendance Heatmap
            </Link>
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
              }}
            >
              Open Standard View
            </Link>
          </div>
        </div>

        {status === 'loading' && <Banner type="default">Loading class groups…</Banner>}
        {status === 'error' && error && <Banner type="error">{error}</Banner>}

        {status === 'success' && board.length === 0 ? (
          <Banner type="info">No class groups match the current filters.</Banner>
        ) : (
          <div style={boardStyle}>
            {board.map(({ group, mentorLabel, utilization }) => (
              <div key={group.id} style={cardStyle}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: '1.3rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>
                  {group.name}
                </div>
                <Pill size="small">{group.mode ?? 'mode tba'}</Pill>
              </div>

              <div style={{ display: 'grid', gap: '0.5rem' }}>
                <div>
                  <div style={labelStyle}>Track</div>
                  <div style={subtleTextStyle}>
                    {typeof group.track === 'object' ? group.track?.name : group.track ?? '—'}
                  </div>
                </div>
                <div>
                  <div style={labelStyle}>Batch</div>
                  <div style={subtleTextStyle}>
                    {typeof group.batch === 'object' ? group.batch?.name : group.batch ?? '—'}
                  </div>
                </div>
                <div>
                  <div style={labelStyle}>Mentors</div>
                  <div style={subtleTextStyle}>{mentorLabel}</div>
                </div>
              </div>

              <div
                style={{
                  background: 'var(--theme-elevation-50)',
                  borderRadius: 'var(--style-radius-s)',
                  padding: '0.75rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.25rem',
                }}
              >
                <div style={labelStyle}>Capacity</div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'baseline' }}>
                  <span style={valueStyle}>{group.capacity ?? '—'}</span>
                  <span style={subtleTextStyle}>{(utilization * 100).toFixed(0)}% utilised</span>
                </div>
                <div
                  style={{
                    height: '8px',
                    width: '100%',
                    borderRadius: '999px',
                    background: 'var(--theme-elevation-100)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${Math.min(100, utilization * 100)}%`,
                      background:
                        utilization >= 0.9
                          ? 'var(--theme-danger-400)'
                          : utilization >= 0.7
                          ? 'var(--theme-warning-400)'
                          : 'var(--theme-success-400)',
                      transition: 'width 0.2s ease',
                    }}
                  />
                </div>
              </div>

              <div style={{ fontSize: '0.75rem', color: 'var(--theme-text-300)' }}>
                {group.startDate
                  ? `Runs ${new Date(group.startDate).toLocaleDateString()}`
                  : 'Start TBA'}
                {group.endDate ? ` – ${new Date(group.endDate).toLocaleDateString()}` : ''}
              </div>
              
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', paddingTop: '0.75rem', borderTop: '1px solid var(--theme-border-color)' }}>
                <Link
                  href={`/admin/views/attendance?classGroup=${group.id}`}
                  style={{
                    padding: '0.5rem 0.75rem',
                    background: 'var(--theme-elevation-50)',
                    border: '1px solid var(--theme-border-color)',
                    borderRadius: 'var(--style-radius-s)',
                    color: 'var(--theme-text-500)',
                    textDecoration: 'none',
                    fontSize: '0.85rem',
                    fontWeight: 500,
                    flex: 1,
                    textAlign: 'center',
                  }}
                >
                  View Attendance
                </Link>
                <Link
                  href={`/admin/collections/class-groups/${group.id}`}
                  style={{
                    padding: '0.5rem 0.75rem',
                    background: 'var(--theme-elevation-50)',
                    border: '1px solid var(--theme-border-color)',
                    borderRadius: 'var(--style-radius-s)',
                    color: 'var(--theme-text-500)',
                    textDecoration: 'none',
                    fontSize: '0.85rem',
                    fontWeight: 500,
                    flex: 1,
                    textAlign: 'center',
                  }}
                >
                  Edit
                </Link>
              </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Gutter>
  )
}

export default ClassGroupBoardView
