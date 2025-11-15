'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState, type CSSProperties } from 'react'

import { Banner, Gutter } from '@payloadcms/ui'

import type { ClassSession } from '@/payload-types'
import { useAdminFetch, useAdminFilters } from '@/lib/admin'

type SessionCalendarViewProps = {
  classGroupId?: number
}

type SessionsResponse = {
  docs?: ClassSession[]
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

const subtleTextStyle: CSSProperties = {
  color: 'var(--theme-text-400)',
  fontSize: '0.88rem',
}

const sectionTitleStyle: CSSProperties = {
  fontSize: '1.2rem',
  fontWeight: 600,
  color: 'var(--theme-text-500)',
}

type DayBucket = {
  date: string
  sessions: ClassSession[]
}

const groupByDay = (sessions: ClassSession[]): DayBucket[] => {
  const buckets = new Map<string, ClassSession[]>()
  sessions.forEach((session) => {
    const key = session.date ? new Date(session.date).toISOString().slice(0, 10) : 'unscheduled'
    const existing = buckets.get(key) ?? []
    existing.push(session)
    buckets.set(key, existing)
  })
  return Array.from(buckets.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, items]) => ({ date, sessions: items }))
}

const formatTimeRange = (session: ClassSession): string => {
  if (!session.startTime && !session.endTime) return 'Time TBA'
  return `${session.startTime ?? ''}${session.endTime ? ` – ${session.endTime}` : ''}`
}

const SessionCalendarView = ({ classGroupId }: SessionCalendarViewProps) => {
  const defaultHeaders = useMemo(() => ({ accept: 'application/json' }), [])
  const fetchJSON = useAdminFetch({ baseUrl: '/api', defaultHeaders })
  const { state: filters } = useAdminFilters()

  const [sessions, setSessions] = useState<ClassSession[]>([])
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true
    const load = async () => {
      setStatus('loading')
      setError(null)

      const params = new URLSearchParams()
      params.set('depth', '1')
      params.set('limit', '200')

      const classGroup = classGroupId ?? filters.classGroupId
      if (classGroup) params.set('where[classGroup][equals]', String(classGroup))
      if (filters.dateRange?.start) params.set('where[date][greater_than_equal]', filters.dateRange.start)
      if (filters.dateRange?.end) params.set('where[date][less_than_equal]', filters.dateRange.end)

      try {
        const response = await fetchJSON<SessionsResponse>(`/class-sessions?${params.toString()}`)
        if (!mounted) return
        setSessions(response.docs ?? [])
        setStatus('success')
      } catch (err) {
        if (!mounted) return
        // Suppress AbortError - it's expected when component unmounts or filters change
        if (err instanceof Error && err.name === 'AbortError') {
          return
        }
        console.error(err)
        setError(err instanceof Error ? err.message : 'Failed to load sessions')
        setStatus('error')
      }
    }
    void load()
    return () => {
      mounted = false
    }
  }, [classGroupId, fetchJSON, filters.classGroupId, filters.dateRange?.end, filters.dateRange?.start])

  const groupedSessions = useMemo(() => groupByDay(sessions), [sessions])
  const defaultViewHref = '/admin/collections/class-sessions'

  return (
    <Gutter className="session-calendar-view">
      <div style={{ paddingBlock: '2rem', display: 'grid', gap: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1.5rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', margin: 0 }}>Session Calendar</h1>
            <p style={subtleTextStyle}>
              Upcoming sessions grouped by day. Class group and date filters derive from the shared toolbar by default.
            </p>
          </div>
          <Link
            href={defaultViewHref}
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

        {status === 'loading' && <Banner type="default">Loading class sessions…</Banner>}
        {status === 'error' && error && <Banner type="error">{error}</Banner>}

        {status === 'success' && groupedSessions.length === 0 ? (
          <Banner type="info">No sessions match the current filters.</Banner>
        ) : (
          groupedSessions.map(({ date, sessions: daySessions }) => (
            <div key={date} style={cardStyle}>
            <div style={sectionTitleStyle}>
              {date === 'unscheduled'
                ? 'Sessions without scheduled date'
                : new Date(date).toLocaleDateString(undefined, {
                    weekday: 'long',
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
            </div>
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              {daySessions.map((session) => (
                <div
                  key={session.id}
                  style={{
                    border: '1px solid var(--theme-border-color)',
                    borderRadius: 'var(--style-radius-s)',
                    padding: '0.75rem',
                    background:
                      session.status === 'completed'
                        ? 'var(--theme-success-100)'
                        : session.status === 'cancelled'
                        ? 'var(--theme-danger-100)'
                        : 'var(--theme-elevation-50)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.35rem',
                  }}
                >
                  <div style={{ fontWeight: 600, color: 'var(--theme-text-500)' }}>
                    {session.title ?? 'Session'}
                  </div>
                  <div style={subtleTextStyle}>
                    {formatTimeRange(session)} · {session.location ?? 'Location TBA'}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--theme-text-300)' }}>
                    Status: {session.status ?? 'scheduled'} · Module:{' '}
                    {typeof session.module === 'object' ? session.module?.name : session.module ?? '—'} · Subject:{' '}
                    {typeof session.subject === 'object'
                      ? session.subject?.name
                      : session.subject ?? '—'}
                  </div>
                </div>
              ))}
            </div>
            </div>
          ))
        )}
      </div>
    </Gutter>
  )
}

export default SessionCalendarView
