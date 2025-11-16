'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState, type CSSProperties } from 'react'

import { Banner, Gutter, Pill } from '@payloadcms/ui'

import type { ClassSession, MentorProfile } from '@/payload-types'
import FilterToolbar from '@/components/admin/FilterToolbar'
import { useAdminFetch, useAdminFilters } from '@/lib/admin'

type MentorsResponse = {
  docs?: MentorProfile[]
}

type ClassSessionsResponse = {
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
  transition: 'all 0.2s ease',
}

const labelStyle: CSSProperties = {
  fontSize: '0.75rem',
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  color: 'var(--theme-text-300)',
  fontWeight: 600,
}

const valueStyle: CSSProperties = {
  fontSize: '0.9rem',
  color: 'var(--theme-text-500)',
}

const MentorRosterView = () => {
  const defaultHeaders = useMemo(() => ({ accept: 'application/json' }), [])
  const fetchJSON = useAdminFetch({ baseUrl: '/api', defaultHeaders })
  const { state: filters } = useAdminFilters()

  const [mentors, setMentors] = useState<MentorProfile[]>([])
  const [sessionsByMentor, setSessionsByMentor] = useState<Map<number, ClassSession[]>>(new Map())
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)

  // Load mentors
  useEffect(() => {
    let mounted = true
    const load = async () => {
      setStatus('loading')
      setError(null)

      const params = new URLSearchParams()
      params.set('limit', '100')
      params.set('depth', '1')
      if (filters.instituteId) params.set('where[primaryInstitute][equals]', String(filters.instituteId))
      if (filters.branchId) params.set('where[primaryBranch][equals]', String(filters.branchId))

      try {
        const response = await fetchJSON<MentorsResponse>(`/mentor-profiles?${params.toString()}`)
        if (!mounted) return
        setMentors(response.docs ?? [])
        setStatus('success')
      } catch (err) {
        if (!mounted) return
        // Suppress AbortError - it's expected when component unmounts or filters change
        if (err instanceof Error && err.name === 'AbortError') {
          return
        }
        console.error(err)
        setError(err instanceof Error ? err.message : 'Failed to load mentors')
        setStatus('error')
      }
    }
    void load()
    return () => {
      mounted = false
    }
  }, [fetchJSON, filters.instituteId, filters.branchId])

  // Load upcoming sessions for all mentors
  useEffect(() => {
    if (mentors.length === 0) return

    let mounted = true
    const load = async () => {
      try {
        // Load all scheduled sessions and filter client-side
        const params = new URLSearchParams()
        params.set('limit', '1000')
        params.set('depth', '1')
        params.set('where[status][equals]', 'scheduled')
        params.set('sort', 'date')

        const response = await fetchJSON<ClassSessionsResponse>(`/class-sessions?${params.toString()}`)
        if (!mounted) return

        const mentorIds = new Set(mentors.map((m) => m.id))
        const sessionsMap = new Map<number, ClassSession[]>()

        response.docs?.forEach((session) => {
          const mentorId =
            typeof session.mentor === 'object' ? session.mentor?.id : typeof session.mentor === 'number' ? session.mentor : null
          if (mentorId && mentorIds.has(mentorId)) {
            const existing = sessionsMap.get(mentorId) ?? []
            sessionsMap.set(mentorId, [...existing, session])
          }
        })

        // Sort sessions by date and take next 3
        sessionsMap.forEach((sessions, mentorId) => {
          const sorted = sessions
            .filter((s) => {
              if (!s.date) return false
              const sessionDate = new Date(s.date)
              return sessionDate >= new Date()
            })
            .sort((a, b) => {
              const dateA = a.date ? new Date(a.date).getTime() : 0
              const dateB = b.date ? new Date(b.date).getTime() : 0
              return dateA - dateB
            })
            .slice(0, 3)
          sessionsMap.set(mentorId, sorted)
        })

        setSessionsByMentor(sessionsMap)
      } catch (err) {
        if (!mounted) return
        // Suppress AbortError - it's expected when component unmounts or filters change
        if (err instanceof Error && err.name === 'AbortError') {
          return
        }
        console.error('Failed to load sessions:', err)
      }
    }
    void load()
    return () => {
      mounted = false
    }
  }, [fetchJSON, mentors])

  const getMentorName = (mentor: MentorProfile): string => {
    if (mentor.user && typeof mentor.user === 'object') {
      return mentor.user.displayName ?? mentor.user.email ?? 'Mentor'
    }
    return 'Mentor'
  }

  const calculateWeeklyHours = (mentor: MentorProfile): number => {
    return mentor.availability?.weeklyHours ?? 0
  }

  const calculateCurrentHours = (mentor: MentorProfile): number => {
    const sessions = sessionsByMentor.get(mentor.id) ?? []
    // Estimate: assume each session is 1-2 hours (simplified)
    // In a real scenario, you'd sum actual session durations
    return sessions.length * 1.5
  }

  const isOverAllocated = (mentor: MentorProfile): boolean => {
    const weeklyHours = calculateWeeklyHours(mentor)
    const currentHours = calculateCurrentHours(mentor)
    return weeklyHours > 0 && currentHours > weeklyHours * 1.1 // 10% buffer
  }

  const getNextSessions = (mentor: MentorProfile): ClassSession[] => {
    return sessionsByMentor.get(mentor.id) ?? []
  }

  return (
    <Gutter>
      <div style={{ paddingBlock: '2rem', display: 'grid', gap: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', margin: 0 }}>Mentor Roster</h1>
            <p style={{ color: 'var(--theme-text-400)', fontSize: '0.95rem', marginTop: '0.5rem' }}>
              View mentor profiles with expertise, availability, and upcoming sessions. Filter by institute or branch.
            </p>
          </div>
          <Link
            href="/admin/collections/mentor-profiles"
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

        <FilterToolbar />

        {status === 'loading' && <Banner type="default">Loading mentors…</Banner>}
        {status === 'error' && error && <Banner type="error">{error}</Banner>}

        {status === 'success' && (
          <>
            {mentors.length === 0 ? (
              <Banner type="info">No mentors found matching the current filters.</Banner>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                  gap: '1.25rem',
                }}
              >
                {mentors.map((mentor) => {
                  const mentorName = getMentorName(mentor)
                  const weeklyHours = calculateWeeklyHours(mentor)
                  const currentHours = calculateCurrentHours(mentor)
                  const overAllocated = isOverAllocated(mentor)
                  const nextSessions = getNextSessions(mentor)
                  const expertise = mentor.expertise ?? []
                  const preferredModes = mentor.availability?.preferredModes ?? []

                  return (
                    <div
                      key={mentor.id}
                      style={{
                        ...cardStyle,
                        border: overAllocated ? '2px solid var(--theme-danger-400)' : cardStyle.border,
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
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <div style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--theme-text-500)', marginBottom: '0.25rem' }}>
                            {mentorName}
                          </div>
                          {mentor.experienceYears && (
                            <div style={{ fontSize: '0.85rem', color: 'var(--theme-text-400)' }}>
                              {mentor.experienceYears} years experience
                            </div>
                          )}
                        </div>
                        {overAllocated && (
                          <>
                            {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                            <Pill
                              size="small"
                              {...({ style: { background: 'var(--theme-danger-400)', color: '#fff' } } as any)}
                            >
                              Over-allocated
                            </Pill>
                          </>
                        )}
                      </div>

                      {mentor.primaryInstitute && (
                        <div>
                          <div style={labelStyle}>Primary Institute</div>
                          <div style={valueStyle}>
                            {typeof mentor.primaryInstitute === 'object'
                              ? mentor.primaryInstitute.name
                              : mentor.primaryInstitute}
                          </div>
                        </div>
                      )}

                      {expertise.length > 0 && (
                        <div>
                          <div style={labelStyle}>Expertise</div>
                          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
                            {expertise.map((exp, idx) => (
                              <>
                                {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                                <Pill
                                  key={idx}
                                  size="small"
                                  {...({
                                    style: {
                                      background: 'var(--theme-success-100)',
                                      border: '1px solid var(--theme-success-400)',
                                      color: 'var(--theme-success-700)',
                                    },
                                  } as any)}
                                >
                                  {exp.label}
                                </Pill>
                              </>
                            ))}
                          </div>
                        </div>
                      )}

                      {preferredModes.length > 0 && (
                        <div>
                          <div style={labelStyle}>Preferred Modes</div>
                          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
                            {preferredModes.map((mode) => (
                              <>
                                {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                                <Pill
                                  key={mode}
                                  size="small"
                                  {...({
                                    style: {
                                      background: 'var(--theme-elevation-200)',
                                      fontSize: '0.75rem',
                                    },
                                  } as any)}
                                >
                                  {mode}
                                </Pill>
                              </>
                            ))}
                          </div>
                        </div>
                      )}

                      <div
                        style={{
                          background: 'var(--theme-elevation-50)',
                          borderRadius: 'var(--style-radius-s)',
                          padding: '0.75rem',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.5rem',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div style={labelStyle}>Weekly Hours</div>
                          <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>
                            {currentHours.toFixed(1)}h / {weeklyHours > 0 ? `${weeklyHours}h` : '—'}
                          </div>
                        </div>
                        {weeklyHours > 0 && (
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
                                width: `${Math.min(100, (currentHours / weeklyHours) * 100)}%`,
                                background: overAllocated
                                  ? 'var(--theme-danger-400)'
                                  : currentHours / weeklyHours > 0.9
                                  ? 'var(--theme-warning-400)'
                                  : 'var(--theme-success-400)',
                                transition: 'width 0.2s ease',
                              }}
                            />
                          </div>
                        )}
                      </div>

                      {nextSessions.length > 0 && (
                        <div>
                          <div style={labelStyle}>Next Sessions</div>
                          <div style={{ display: 'grid', gap: '0.5rem', marginTop: '0.5rem' }}>
                            {nextSessions.map((session) => {
                              const classGroup = typeof session.classGroup === 'object' ? session.classGroup : null
                              const sessionDate = session.date ? new Date(session.date) : null
                              return (
                                <div
                                  key={session.id}
                                  style={{
                                    padding: '0.5rem',
                                    background: 'var(--theme-elevation-50)',
                                    borderRadius: 'var(--style-radius-s)',
                                    border: '1px solid var(--theme-border-color)',
                                    fontSize: '0.85rem',
                                  }}
                                >
                                  <div style={{ fontWeight: 600, color: 'var(--theme-text-500)', marginBottom: '0.25rem' }}>
                                    {session.title ?? 'Session'}
                                  </div>
                                  {sessionDate && (
                                    <div style={{ fontSize: '0.75rem', color: 'var(--theme-text-400)' }}>
                                      {sessionDate.toLocaleDateString('en-US', {
                                        weekday: 'short',
                                        month: 'short',
                                        day: 'numeric',
                                        hour: '2-digit',
                                        minute: '2-digit',
                                      })}
                                    </div>
                                  )}
                                  {classGroup && (
                                    <div style={{ fontSize: '0.75rem', color: 'var(--theme-text-400)', marginTop: '0.25rem' }}>
                                      {classGroup.name}
                                    </div>
                                  )}
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      )}

                      <div
                        style={{
                          display: 'flex',
                          gap: '0.5rem',
                          marginTop: '0.5rem',
                          paddingTop: '0.75rem',
                          borderTop: '1px solid var(--theme-border-color)',
                        }}
                      >
                        <Link
                          href={`/admin/collections/mentor-profiles/${mentor.id}`}
                          style={{
                            flex: 1,
                            padding: '0.5rem',
                            background: 'var(--theme-elevation-50)',
                            border: '1px solid var(--theme-border-color)',
                            borderRadius: 'var(--style-radius-s)',
                            color: 'var(--theme-text-500)',
                            textDecoration: 'none',
                            fontSize: '0.85rem',
                            textAlign: 'center',
                            fontWeight: 500,
                          }}
                        >
                          View Profile
                        </Link>
                        {nextSessions.length > 0 && (
                          <Link
                            href={`/admin/views/sessions?mentor=${mentor.id}`}
                            style={{
                              flex: 1,
                              padding: '0.5rem',
                              background: 'var(--theme-elevation-50)',
                              border: '1px solid var(--theme-border-color)',
                              borderRadius: 'var(--style-radius-s)',
                              color: 'var(--theme-text-500)',
                              textDecoration: 'none',
                              fontSize: '0.85rem',
                              textAlign: 'center',
                              fontWeight: 500,
                            }}
                          >
                            View Sessions
                          </Link>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </>
        )}
      </div>
    </Gutter>
  )
}

export default MentorRosterView

