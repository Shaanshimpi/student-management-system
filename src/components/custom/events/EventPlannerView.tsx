'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState, type CSSProperties } from 'react'

import { Banner, Gutter, Pill } from '@payloadcms/ui'

import type { Event } from '@/payload-types'
import FilterToolbar from '@/components/admin/FilterToolbar'
import { useAdminFetch, useAdminFilters } from '@/lib/admin'

type EventsResponse = {
  docs?: Event[]
}

const EventPlannerView = () => {
  const defaultHeaders = useMemo(() => ({ accept: 'application/json' }), [])
  const fetchJSON = useAdminFetch({ baseUrl: '/api', defaultHeaders })
  const { state: filters } = useAdminFilters()

  const [events, setEvents] = useState<Event[]>([])
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true
    const load = async () => {
      setStatus('loading')
      setError(null)

      const params = new URLSearchParams()
      params.set('limit', '100')
      params.set('depth', '2')
      params.set('sort', 'startDateTime')
      if (filters.instituteId != null && filters.instituteId !== 0) {
        params.set('where[institute][equals]', String(filters.instituteId))
      }

      try {
        const response = await fetchJSON<EventsResponse>(`/events?${params.toString()}`)
        if (!mounted) return
        setEvents(response.docs ?? [])
        setStatus('success')
      } catch (err) {
        if (!mounted) return
        if (err instanceof Error && err.name === 'AbortError') {
          return
        }
        console.error(err)
        setError(err instanceof Error ? err.message : 'Failed to load events')
        setStatus('error')
      }
    }
    void load()
    return () => {
      mounted = false
    }
  }, [fetchJSON, filters.instituteId])

  // Group events by date for calendar view
  const eventsByDate = useMemo(() => {
    const grouped: { [date: string]: Event[] } = {}
    events.forEach((event) => {
      if (!event.startDateTime) return
      const dateStr = typeof event.startDateTime === 'string' 
        ? event.startDateTime.split('T')[0] 
        : new Date(event.startDateTime).toISOString().split('T')[0]
      if (!grouped[dateStr]) {
        grouped[dateStr] = []
      }
      grouped[dateStr].push(event)
    })
    return grouped
  }, [events])

  // Get upcoming events (next 30 days)
  const upcomingEvents = useMemo(() => {
    const now = new Date()
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
    return events.filter((event) => {
      if (!event.startDateTime) return false
      const eventDate = new Date(event.startDateTime)
      return eventDate >= now && eventDate <= thirtyDaysFromNow
    })
  }, [events])

  // Get past events
  const pastEvents = useMemo(() => {
    const now = new Date()
    return events.filter((event) => {
      if (!event.startDateTime) return false
      const eventDate = new Date(event.startDateTime)
      return eventDate < now
    })
  }, [events])

  const getDaysUntilEvent = (event: Event): number => {
    if (!event.startDateTime) return 0
    const eventDate = new Date(event.startDateTime)
    const now = new Date()
    const diffTime = eventDate.getTime() - now.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const handleExportAttendance = (event: Event) => {
    // Placeholder for attendance export
    // In a real implementation, this would fetch RSVP data and export as CSV
    const csvContent = `Event Name,Date,Location,RSVP Required,Max Attendees\n"${event.name}","${event.startDateTime ? new Date(event.startDateTime).toLocaleDateString() : 'N/A'}","${event.location || 'N/A'}","${event.rsvp?.required ? 'Yes' : 'No'}","${event.rsvp?.maxAttendees || 'Unlimited'}"\n`
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', `event_${event.id}_${new Date().toISOString().split('T')[0]}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  return (
    <Gutter>
      <div style={{ paddingBlock: '2rem', display: 'grid', gap: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', margin: 0 }}>Event Planner</h1>
            <p style={{ color: 'var(--theme-text-400)', fontSize: '0.95rem', marginTop: '0.5rem' }}>
              View events in calendar or list format. Track RSVP stats, waitlist, and manage attendance.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link
              href="/admin/collections/events/create"
              style={{
                padding: '0.5rem 1rem',
                background: 'var(--theme-success-500)',
                color: '#fff',
                textDecoration: 'none',
                borderRadius: 'var(--style-radius-s)',
                fontWeight: 600,
                fontSize: '0.9rem',
              }}
            >
              Create Event
            </Link>
            <Link
              href="/admin/collections/events"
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

        <FilterToolbar />

        {/* View Mode Toggle */}
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>View:</label>
          {(['calendar', 'list'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              style={{
                padding: '0.5rem 1rem',
                background: viewMode === mode ? 'var(--theme-success-500)' : 'var(--theme-elevation-100)',
                color: viewMode === mode ? '#fff' : 'var(--theme-text-500)',
                border: '1px solid var(--theme-border-color)',
                borderRadius: 'var(--style-radius-s)',
                cursor: 'pointer',
                fontWeight: viewMode === mode ? 600 : 400,
                fontSize: '0.85rem',
                textTransform: 'capitalize',
              }}
            >
              {mode === 'calendar' ? 'Calendar' : 'List'}
            </button>
          ))}
        </div>

        {status === 'loading' && <Banner type="default">Loading events…</Banner>}
        {status === 'error' && error && <Banner type="error">{error}</Banner>}

        {status === 'success' && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: selectedEvent ? '1fr 400px' : '1fr',
              gap: '2rem',
              alignItems: 'flex-start',
            }}
          >
            {/* Main Content */}
            <div>
              {viewMode === 'calendar' ? (
                <div style={{ display: 'grid', gap: '1.5rem' }}>
                  {/* Upcoming Events Section */}
                  <div>
                    <h2 style={{ fontSize: '1.5rem', margin: 0, marginBottom: '1rem' }}>Upcoming Events (Next 30 Days)</h2>
                    <div style={{ display: 'grid', gap: '1rem' }}>
                      {upcomingEvents.map((event) => {
                        const daysUntil = getDaysUntilEvent(event)
                        return (
                          <div
                            key={event.id}
                            style={{
                              background: 'var(--theme-elevation-100)',
                              border: '1px solid var(--theme-border-color)',
                              borderRadius: 'var(--style-radius-m)',
                              padding: '1.25rem',
                              cursor: 'pointer',
                              transition: 'all 0.2s ease',
                              borderColor: selectedEvent?.id === event.id ? 'var(--theme-success-500)' : 'var(--theme-border-color)',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = 'var(--theme-elevation-200)'
                              e.currentTarget.style.transform = 'translateY(-2px)'
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = 'var(--theme-elevation-100)'
                              e.currentTarget.style.transform = 'translateY(0)'
                            }}
                            onClick={() => setSelectedEvent(event)}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                              <div style={{ flex: 1 }}>
                                <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--theme-text-500)', marginBottom: '0.25rem' }}>
                                  {event.name}
                                </div>
                                <div style={{ fontSize: '0.85rem', color: 'var(--theme-text-400)' }}>
                                  {typeof event.institute === 'object' ? event.institute?.name : 'Institute'}
                                </div>
                              </div>
                              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                {event.isMandatory && (
                                  <>
                                    {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                                    <Pill
                                      size="small"
                                      {...({ style: { background: 'var(--theme-danger-500)', color: '#fff' } } as any)}
                                    >
                                      Mandatory
                                    </Pill>
                                  </>
                                )}
                                {daysUntil >= 0 && daysUntil <= 7 && (
                                  <>
                                    {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                                    <Pill
                                      size="small"
                                      {...({ style: { background: 'var(--theme-warning-500)', color: '#fff' } } as any)}
                                    >
                                      {daysUntil === 0 ? 'Today' : daysUntil === 1 ? 'Tomorrow' : `${daysUntil} days`}
                                    </Pill>
                                  </>
                                )}
                              </div>
                            </div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--theme-text-500)', marginBottom: '0.5rem' }}>
                              {event.startDateTime
                                ? new Date(event.startDateTime).toLocaleString('en-US', {
                                    weekday: 'short',
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })
                                : 'Date TBA'}
                              {event.endDateTime && ` - ${new Date(event.endDateTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`}
                            </div>
                            {event.location && (
                              <div style={{ fontSize: '0.85rem', color: 'var(--theme-text-400)', marginBottom: '0.5rem' }}>
                                📍 {event.location}
                              </div>
                            )}
                            {event.rsvp && (
                              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                {event.rsvp.required && (
                                  <>
                                    {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                                    <Pill
                                      size="small"
                                      {...({ style: { background: 'var(--theme-elevation-200)' } } as any)}
                                    >
                                      RSVP Required
                                    </Pill>
                                  </>
                                )}
                                {event.rsvp.maxAttendees && (
                                  <>
                                    {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                                    <Pill
                                      size="small"
                                      {...({ style: { background: 'var(--theme-elevation-200)' } } as any)}
                                    >
                                      Max {event.rsvp.maxAttendees} attendees
                                    </Pill>
                                  </>
                                )}
                                {event.rsvp.deadline && (
                                  <>
                                    {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                                    <Pill
                                      size="small"
                                      {...({ style: { background: 'var(--theme-elevation-200)' } } as any)}
                                    >
                                      Deadline: {new Date(event.rsvp.deadline).toLocaleDateString()}
                                    </Pill>
                                  </>
                                )}
                              </div>
                            )}
                          </div>
                        )
                      })}
                      {upcomingEvents.length === 0 && (
                        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--theme-text-400)', fontStyle: 'italic' }}>
                          No upcoming events in the next 30 days.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Past Events Section */}
                  {pastEvents.length > 0 && (
                    <div>
                      <h2 style={{ fontSize: '1.5rem', margin: 0, marginBottom: '1rem' }}>Past Events</h2>
                      <div style={{ display: 'grid', gap: '1rem' }}>
                        {pastEvents.slice(0, 10).map((event) => (
                          <div
                            key={event.id}
                            style={{
                              background: 'var(--theme-elevation-50)',
                              border: '1px solid var(--theme-border-color)',
                              borderRadius: 'var(--style-radius-m)',
                              padding: '1rem',
                              opacity: 0.7,
                            }}
                          >
                            <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--theme-text-500)', marginBottom: '0.25rem' }}>
                              {event.name}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--theme-text-400)' }}>
                              {event.startDateTime ? new Date(event.startDateTime).toLocaleDateString() : 'Date TBA'}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ display: 'grid', gap: '1rem' }}>
                  {events.map((event) => {
                    const daysUntil = getDaysUntilEvent(event)
                    const isPast = daysUntil < 0
                    return (
                      <div
                        key={event.id}
                        style={{
                          background: isPast ? 'var(--theme-elevation-50)' : 'var(--theme-elevation-100)',
                          border: '1px solid var(--theme-border-color)',
                          borderRadius: 'var(--style-radius-m)',
                          padding: '1.25rem',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          opacity: isPast ? 0.7 : 1,
                          borderColor: selectedEvent?.id === event.id ? 'var(--theme-success-500)' : 'var(--theme-border-color)',
                        }}
                        onMouseEnter={(e) => {
                          if (!isPast) {
                            e.currentTarget.style.background = 'var(--theme-elevation-200)'
                            e.currentTarget.style.transform = 'translateY(-2px)'
                          }
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = isPast ? 'var(--theme-elevation-50)' : 'var(--theme-elevation-100)'
                          e.currentTarget.style.transform = 'translateY(0)'
                        }}
                        onClick={() => setSelectedEvent(event)}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--theme-text-500)', marginBottom: '0.25rem' }}>
                              {event.name}
                            </div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--theme-text-400)' }}>
                              {typeof event.institute === 'object' ? event.institute?.name : 'Institute'}
                            </div>
                          </div>
                          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            {event.isMandatory && (
                              <>
                                {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                                <Pill
                                  size="small"
                                  {...({ style: { background: 'var(--theme-danger-500)', color: '#fff' } } as any)}
                                >
                                  Mandatory
                                </Pill>
                              </>
                            )}
                            {!isPast && daysUntil <= 7 && (
                              <>
                                {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                                <Pill
                                  size="small"
                                  {...({ style: { background: 'var(--theme-warning-500)', color: '#fff' } } as any)}
                                >
                                  {daysUntil === 0 ? 'Today' : daysUntil === 1 ? 'Tomorrow' : `${daysUntil} days`}
                                </Pill>
                              </>
                            )}
                            {isPast && (
                              <>
                                {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                                <Pill
                                  size="small"
                                  {...({ style: { background: 'var(--theme-text-400)', color: '#fff' } } as any)}
                                >
                                  Past
                                </Pill>
                              </>
                            )}
                          </div>
                        </div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--theme-text-500)', marginBottom: '0.5rem' }}>
                          {event.startDateTime
                            ? new Date(event.startDateTime).toLocaleString('en-US', {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : 'Date TBA'}
                          {event.endDateTime && ` - ${new Date(event.endDateTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`}
                        </div>
                        {event.location && (
                          <div style={{ fontSize: '0.85rem', color: 'var(--theme-text-400)', marginBottom: '0.5rem' }}>
                            📍 {event.location}
                          </div>
                        )}
                      </div>
                    )
                  })}
                  {events.length === 0 && (
                    <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--theme-text-400)', fontStyle: 'italic' }}>
                      No events found. Click "Create Event" to get started.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Event Detail Panel */}
            {selectedEvent && (
              <div
                style={{
                  position: 'sticky',
                  top: '2rem',
                  background: 'var(--theme-elevation-100)',
                  border: '1px solid var(--theme-border-color)',
                  borderRadius: 'var(--style-radius-m)',
                  padding: '1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem',
                  maxHeight: 'calc(100vh - 4rem)',
                  overflowY: 'auto',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ fontSize: '1.25rem', margin: 0 }}>Event Details</h3>
                  <button
                    onClick={() => setSelectedEvent(null)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      fontSize: '1.5rem',
                      cursor: 'pointer',
                      color: 'var(--theme-text-400)',
                    }}
                  >
                    ×
                  </button>
                </div>

                <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>{selectedEvent.name}</div>

                <div
                  style={{
                    padding: '1rem',
                    background: 'var(--theme-elevation-50)',
                    borderRadius: 'var(--style-radius-s)',
                    display: 'grid',
                    gap: '0.75rem',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.25rem' }}>
                      Institute
                    </div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--theme-text-500)' }}>
                      {typeof selectedEvent.institute === 'object' ? selectedEvent.institute?.name : 'N/A'}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.25rem' }}>
                      Start Date/Time
                    </div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--theme-text-500)' }}>
                      {selectedEvent.startDateTime
                        ? new Date(selectedEvent.startDateTime).toLocaleString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : 'Not scheduled'}
                    </div>
                  </div>
                  {selectedEvent.endDateTime && (
                    <div>
                      <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.25rem' }}>
                        End Date/Time
                      </div>
                      <div style={{ fontSize: '0.9rem', color: 'var(--theme-text-500)' }}>
                        {new Date(selectedEvent.endDateTime).toLocaleString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </div>
                  )}
                  {selectedEvent.location && (
                    <div>
                      <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.25rem' }}>
                        Location
                      </div>
                      <div style={{ fontSize: '0.9rem', color: 'var(--theme-text-500)' }}>📍 {selectedEvent.location}</div>
                    </div>
                  )}
                  {selectedEvent.isMandatory && (
                    <div>
                      {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                      <Pill
                        size="small"
                        {...({ style: { background: 'var(--theme-danger-500)', color: '#fff' } } as any)}
                      >
                        Mandatory Event
                      </Pill>
                    </div>
                  )}
                </div>

                {selectedEvent.description && (
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--theme-text-500)' }}>
                      Description
                    </div>
                    <div
                      style={{
                        fontSize: '0.9rem',
                        lineHeight: '1.6',
                        color: 'var(--theme-text-500)',
                      }}
                      dangerouslySetInnerHTML={{
                        __html: typeof selectedEvent.description === 'string' ? selectedEvent.description : 'No description',
                      }}
                    />
                  </div>
                )}

                {selectedEvent.rsvp && (
                  <div
                    style={{
                      padding: '1rem',
                      background: 'var(--theme-elevation-50)',
                      borderRadius: 'var(--style-radius-s)',
                      border: '1px solid var(--theme-border-color)',
                    }}
                  >
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.75rem', color: 'var(--theme-text-500)' }}>
                      RSVP Information
                    </div>
                    <div style={{ display: 'grid', gap: '0.5rem' }}>
                      <div style={{ fontSize: '0.85rem', color: 'var(--theme-text-500)' }}>
                        Required: {selectedEvent.rsvp.required ? 'Yes' : 'No'}
                      </div>
                      {selectedEvent.rsvp.maxAttendees && (
                        <div style={{ fontSize: '0.85rem', color: 'var(--theme-text-500)' }}>
                          Max Attendees: {selectedEvent.rsvp.maxAttendees}
                        </div>
                      )}
                      {selectedEvent.rsvp.deadline && (
                        <div style={{ fontSize: '0.85rem', color: 'var(--theme-text-500)' }}>
                          RSVP Deadline: {new Date(selectedEvent.rsvp.deadline).toLocaleDateString()}
                        </div>
                      )}
                      {/* Placeholder for RSVP stats - would need RSVP collection data */}
                      <div style={{ fontSize: '0.75rem', color: 'var(--theme-text-400)', fontStyle: 'italic', marginTop: '0.5rem' }}>
                        RSVP stats would be displayed here when RSVP collection is available
                      </div>
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
                  <button
                    onClick={() => handleExportAttendance(selectedEvent)}
                    style={{
                      padding: '0.75rem',
                      background: 'var(--theme-elevation-100)',
                      border: '1px solid var(--theme-border-color)',
                      borderRadius: 'var(--style-radius-s)',
                      color: 'var(--theme-text-500)',
                      fontWeight: 600,
                      fontSize: '0.9rem',
                      cursor: 'pointer',
                    }}
                  >
                    Export Attendance
                  </button>
                  <Link
                    href={`/admin/collections/events/${selectedEvent.id}`}
                    style={{
                      padding: '0.75rem',
                      background: 'var(--theme-success-500)',
                      color: '#fff',
                      textDecoration: 'none',
                      borderRadius: 'var(--style-radius-s)',
                      textAlign: 'center',
                      fontWeight: 600,
                      fontSize: '0.9rem',
                    }}
                  >
                    Edit in Standard View
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Gutter>
  )
}

export default EventPlannerView


