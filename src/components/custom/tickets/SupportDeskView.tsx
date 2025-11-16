'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState, type CSSProperties } from 'react'

import { Banner, Gutter, Pill } from '@payloadcms/ui'

import type { Ticket } from '@/payload-types'
import FilterToolbar from '@/components/admin/FilterToolbar'
import { useAdminFetch, useAdminFilters } from '@/lib/admin'

type TicketsResponse = {
  docs?: Ticket[]
}

const calculateSLA = (createdAt: string, priority: string): { status: 'breached' | 'warning' | 'ok'; timeLeft: string } => {
  const creationTime = new Date(createdAt).getTime()
  const now = Date.now()

  // SLA based on priority: urgent=4h, high=24h, medium=48h, low=72h
  const slaHours: { [key: string]: number } = {
    urgent: 4,
    high: 24,
    medium: 48,
    low: 72,
  }

  const slaDeadline = creationTime + (slaHours[priority] || 48) * 60 * 60 * 1000
  const remainingTime = slaDeadline - now
  const isBreached = remainingTime < 0

  const absTime = Math.abs(remainingTime)
  const hours = Math.floor(absTime / (1000 * 60 * 60))
  const minutes = Math.floor((absTime % (1000 * 60 * 60)) / (1000 * 60))

  let timeLeft = ''
  if (hours > 0) timeLeft += `${hours}h `
  if (minutes > 0) timeLeft += `${minutes}m `

  if (timeLeft === '') timeLeft = '0m '

  return {
    status: isBreached ? 'breached' : remainingTime <= slaHours[priority] * 0.25 * 60 * 60 * 1000 ? 'warning' : 'ok',
    timeLeft: isBreached ? `${timeLeft.trim()} overdue` : `${timeLeft.trim()} remaining`,
  }
}

const SupportDeskView = () => {
  const defaultHeaders = useMemo(() => ({ accept: 'application/json' }), [])
  const fetchJSON = useAdminFetch({ baseUrl: '/api', defaultHeaders })
  const { state: filters } = useAdminFilters()

  const [tickets, setTickets] = useState<Ticket[]>([])
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null)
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
      params.set('sort', '-createdAt')

      try {
        const response = await fetchJSON<TicketsResponse>(`/tickets?${params.toString()}`)
        if (!mounted) return
        setTickets(response.docs ?? [])
        setStatus('success')
      } catch (err) {
        if (!mounted) return
        if (err instanceof Error && err.name === 'AbortError') {
          return
        }
        console.error(err)
        setError(err instanceof Error ? err.message : 'Failed to load tickets')
        setStatus('error')
      }
    }
    void load()
    return () => {
      mounted = false
    }
  }, [fetchJSON])

  // Group tickets by status
  const groupedTickets = useMemo(() => {
    const groups: { [status: string]: Ticket[] } = {
      open: [],
      'in-progress': [],
      resolved: [],
      closed: [],
    }
    tickets.forEach((ticket) => {
      const ticketStatus = ticket.status || 'open'
      if (groups[ticketStatus]) {
        groups[ticketStatus].push(ticket)
      }
    })
    return groups
  }, [tickets])

  const getPriorityColor = (priority: string | undefined): string => {
    switch (priority) {
      case 'urgent':
        return 'var(--theme-danger-500)'
      case 'high':
        return 'var(--theme-warning-500)'
      case 'medium':
        return 'var(--theme-success-500)'
      case 'low':
        return 'var(--theme-text-400)'
      default:
        return 'var(--theme-text-400)'
    }
  }

  const getRequesterName = (ticket: Ticket): string => {
    if (ticket.requester?.user && typeof ticket.requester.user === 'object') {
      return ticket.requester.user.displayName ?? ticket.requester.user.email ?? 'User'
    }
    if (ticket.requester?.student && typeof ticket.requester.student === 'object') {
      return ticket.requester.student.displayName ?? ticket.requester.student.admissionNumber ?? 'Student'
    }
    if (ticket.requester?.guardian && typeof ticket.requester.guardian === 'object') {
      return ticket.requester.guardian.primaryContactName ?? 'Guardian'
    }
    return 'Unknown'
  }

  return (
    <Gutter>
      <div style={{ paddingBlock: '2rem', display: 'grid', gap: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', margin: 0 }}>Support Desk</h1>
            <p style={{ color: 'var(--theme-text-400)', fontSize: '0.95rem', marginTop: '0.5rem' }}>
              Manage support tickets with SLA tracking. View conversations and merge related tickets.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link
              href="/admin/collections/tickets/create"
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
              Create Ticket
            </Link>
            <Link
              href="/admin/collections/tickets"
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

        {status === 'loading' && <Banner type="default">Loading tickets…</Banner>}
        {status === 'error' && error && <Banner type="error">{error}</Banner>}

        {status === 'success' && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: selectedTicket ? '1fr 500px' : '1fr',
              gap: '2rem',
              alignItems: 'flex-start',
            }}
          >
            {/* Kanban Board */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '1.5rem',
              }}
            >
              {Object.entries(groupedTickets).map(([statusKey, statusTickets]) => (
                <div
                  key={statusKey}
                  style={{
                    background: 'var(--theme-elevation-50)',
                    border: '1px solid var(--theme-border-color)',
                    borderRadius: 'var(--style-radius-m)',
                    padding: '1rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.75rem',
                    minHeight: '400px',
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.9rem',
                      fontWeight: 600,
                      textTransform: 'capitalize',
                      color: 'var(--theme-text-500)',
                      paddingBottom: '0.75rem',
                      borderBottom: '1px solid var(--theme-border-color)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span>{statusKey.replace('-', ' ')}</span>
                    {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                    <Pill
                      size="small"
                      {...({ style: { background: 'var(--theme-elevation-200)' } } as any)}
                    >
                      {statusTickets.length}
                    </Pill>
                  </div>
                  {statusTickets.length === 0 ? (
                    <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--theme-text-400)', fontStyle: 'italic' }}>
                      No {statusKey} tickets
                    </div>
                  ) : (
                    statusTickets.map((ticket) => {
                      const sla = ticket.createdAt ? calculateSLA(ticket.createdAt, ticket.priority || 'medium') : null
                      const isSlaBreached = sla?.status === 'breached'
                      const isSlaWarning = sla?.status === 'warning'

                      return (
                        <div
                          key={ticket.id}
                          style={{
                            background: 'var(--theme-elevation-100)',
                            border: '1px solid var(--theme-border-color)',
                            borderRadius: 'var(--style-radius-s)',
                            padding: '0.75rem',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            borderColor:
                              selectedTicket?.id === ticket.id
                                ? 'var(--theme-success-500)'
                                : isSlaBreached
                                ? 'var(--theme-danger-500)'
                                : isSlaWarning
                                ? 'var(--theme-warning-500)'
                                : 'var(--theme-border-color)',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'var(--theme-elevation-200)'
                            e.currentTarget.style.transform = 'translateY(-2px)'
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'var(--theme-elevation-100)'
                            e.currentTarget.style.transform = 'translateY(0)'
                          }}
                          onClick={() => setSelectedTicket(ticket)}
                        >
                          <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--theme-text-500)', marginBottom: '0.5rem' }}>
                            {ticket.subject}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--theme-text-400)', marginBottom: '0.5rem' }}>
                            {getRequesterName(ticket)}
                          </div>
                          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                            {ticket.priority && (
                              <>
                                {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                                <Pill
                                  size="small"
                                  {...({ style: { background: getPriorityColor(ticket.priority), color: '#fff' } } as any)}
                                >
                                  {ticket.priority}
                                </Pill>
                              </>
                            )}
                            {sla && (ticket.status === 'open' || ticket.status === 'in-progress') && (
                              <>
                                {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                                <Pill
                                  size="small"
                                  {...({
                                    style: {
                                      background:
                                        sla.status === 'breached'
                                          ? 'var(--theme-danger-500)'
                                          : sla.status === 'warning'
                                          ? 'var(--theme-warning-500)'
                                          : 'var(--theme-success-500)',
                                      color: '#fff',
                                    },
                                  } as any)}
                                >
                                  {sla.timeLeft}
                                </Pill>
                              </>
                            )}
                          </div>
                          {ticket.comments && Array.isArray(ticket.comments) && ticket.comments.length > 0 && (
                            <div style={{ fontSize: '0.75rem', color: 'var(--theme-text-400)' }}>
                              {ticket.comments.length} comment{ticket.comments.length !== 1 ? 's' : ''}
                            </div>
                          )}
                        </div>
                      )
                    })
                  )}
                </div>
              ))}
            </div>

            {/* Conversation Panel */}
            {selectedTicket && (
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
                  <h3 style={{ fontSize: '1.25rem', margin: 0 }}>Ticket Details</h3>
                  <button
                    onClick={() => setSelectedTicket(null)}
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

                <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>{selectedTicket.subject}</div>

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
                      Requester
                    </div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--theme-text-500)' }}>{getRequesterName(selectedTicket)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.25rem' }}>
                      Priority
                    </div>
                    {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                    <Pill
                      size="small"
                      {...({ style: { background: getPriorityColor(selectedTicket.priority ?? 'medium'), color: '#fff' } } as any)}
                    >
                      {selectedTicket.priority || 'medium'}
                    </Pill>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.25rem' }}>
                      Status
                    </div>
                    {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                    <Pill
                      size="small"
                      {...({
                        style: {
                          background:
                            selectedTicket.status === 'resolved'
                              ? 'var(--theme-success-400)'
                              : selectedTicket.status === 'closed'
                              ? 'var(--theme-text-400)'
                              : selectedTicket.status === 'in-progress'
                              ? 'var(--theme-warning-400)'
                              : 'var(--theme-accent-400)',
                          color: '#fff',
                        },
                      } as any)}
                    >
                      {selectedTicket.status || 'open'}
                    </Pill>
                  </div>
                  {selectedTicket.createdAt && (
                    <div>
                      <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.25rem' }}>
                        Created
                      </div>
                      <div style={{ fontSize: '0.9rem', color: 'var(--theme-text-500)' }}>
                        {new Date(selectedTicket.createdAt).toLocaleString()}
                      </div>
                    </div>
                  )}
                  {selectedTicket.createdAt &&
                    (selectedTicket.status === 'open' || selectedTicket.status === 'in-progress') &&
                    (() => {
                      const sla = calculateSLA(selectedTicket.createdAt, selectedTicket.priority || 'medium')
                      return (
                        <div>
                          <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.25rem' }}>
                            SLA Status
                          </div>
                          {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                          <Pill
                            size="small"
                            {...({
                              style: {
                                background:
                                  sla.status === 'breached'
                                    ? 'var(--theme-danger-500)'
                                    : sla.status === 'warning'
                                    ? 'var(--theme-warning-500)'
                                    : 'var(--theme-success-500)',
                                color: '#fff',
                              },
                            } as any)}
                          >
                            {sla.timeLeft}
                          </Pill>
                        </div>
                      )
                    })()}
                </div>

                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--theme-text-500)' }}>Description</div>
                  <div
                    style={{
                      fontSize: '0.9rem',
                      lineHeight: '1.6',
                      color: 'var(--theme-text-500)',
                      padding: '1rem',
                      background: 'var(--theme-elevation-50)',
                      borderRadius: 'var(--style-radius-s)',
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {selectedTicket.description}
                  </div>
                </div>

                {/* Conversation Thread */}
                {selectedTicket.comments && Array.isArray(selectedTicket.comments) && selectedTicket.comments.length > 0 && (
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.75rem', color: 'var(--theme-text-500)' }}>
                      Conversation ({selectedTicket.comments.length})
                    </div>
                    <div style={{ display: 'grid', gap: '1rem' }}>
                      {selectedTicket.comments.map((comment, idx) => (
                        <div
                          key={idx}
                          style={{
                            padding: '1rem',
                            background: 'var(--theme-elevation-50)',
                            borderRadius: 'var(--style-radius-s)',
                            borderLeft: '3px solid var(--theme-accent-500)',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>
                              {comment.author && typeof comment.author === 'object'
                                ? comment.author.displayName ?? comment.author.email ?? 'User'
                                : 'Unknown Author'}
                            </div>
                            {comment.createdAt && (
                              <div style={{ fontSize: '0.75rem', color: 'var(--theme-text-400)' }}>
                                {new Date(comment.createdAt).toLocaleString()}
                              </div>
                            )}
                          </div>
                          <div style={{ fontSize: '0.9rem', lineHeight: '1.6', color: 'var(--theme-text-500)', whiteSpace: 'pre-wrap' }}>
                            {comment.message}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
                  <Link
                    href={`/admin/collections/tickets/${selectedTicket.id}`}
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

export default SupportDeskView


