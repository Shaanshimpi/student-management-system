'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState, type CSSProperties } from 'react'

import { Banner, Gutter, Pill } from '@payloadcms/ui'

import type { Notification } from '@/payload-types'
import FilterToolbar from '@/components/admin/FilterToolbar'
import { useAdminFetch, useAdminFilters } from '@/lib/admin'

type NotificationsResponse = {
  docs?: Notification[]
}

const NotificationRunLogView = () => {
  const defaultHeaders = useMemo(() => ({ accept: 'application/json' }), [])
  const fetchJSON = useAdminFetch({ baseUrl: '/api', defaultHeaders })
  const { state: filters } = useAdminFilters()

  const [notifications, setNotifications] = useState<Notification[]>([])
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null)
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [channelFilter, setChannelFilter] = useState<string>('all')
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
      params.set('sort', '-sentAt')
      if (filters.instituteId != null && filters.instituteId !== 0) {
        // Filter by institute through announcement or event if needed
      }

      try {
        const response = await fetchJSON<NotificationsResponse>(`/notifications?${params.toString()}`)
        if (!mounted) return
        setNotifications(response.docs ?? [])
        setStatus('success')
      } catch (err) {
        if (!mounted) return
        if (err instanceof Error && err.name === 'AbortError') {
          return
        }
        console.error(err)
        setError(err instanceof Error ? err.message : 'Failed to load notifications')
        setStatus('error')
      }
    }
    void load()
    return () => {
      mounted = false
    }
  }, [fetchJSON, filters.instituteId])

  // Filter notifications
  const filteredNotifications = useMemo(() => {
    return notifications.filter((notif) => {
      if (statusFilter !== 'all' && notif.status !== statusFilter) return false
      if (channelFilter !== 'all' && !notif.channels?.includes(channelFilter as any)) return false
      return true
    })
  }, [notifications, statusFilter, channelFilter])

  // Calculate channel-wise stats
  const channelStats = useMemo(() => {
    const stats: { [channel: string]: { total: number; sent: number; failed: number } } = {
      email: { total: 0, sent: 0, failed: 0 },
      sms: { total: 0, sent: 0, failed: 0 },
      push: { total: 0, sent: 0, failed: 0 },
      'in-app': { total: 0, sent: 0, failed: 0 },
    }

    notifications.forEach((notif) => {
      notif.channels?.forEach((channel) => {
        if (stats[channel]) {
          stats[channel].total++
          if (notif.status === 'sent') stats[channel].sent++
          if (notif.status === 'failed') stats[channel].failed++
        }
      })
    })

    return stats
  }, [notifications])

  // Group errors
  const errorGroups = useMemo(() => {
    const groups: { [key: string]: Notification[] } = {}
    notifications
      .filter((n) => n.status === 'failed')
      .forEach((notif) => {
        const key = notif.message?.substring(0, 50) || 'Unknown error'
        if (!groups[key]) groups[key] = []
        groups[key].push(notif)
      })
    return groups
  }, [notifications])

  return (
    <Gutter>
      <div style={{ paddingBlock: '2rem', display: 'grid', gap: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', margin: 0 }}>Notification Run Log</h1>
            <p style={{ color: 'var(--theme-text-400)', fontSize: '0.95rem', marginTop: '0.5rem' }}>
              Track notification delivery across channels, view delivery stats, and inspect raw payloads.
            </p>
          </div>
          <Link
            href="/admin/collections/notifications"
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

        {/* Filters */}
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, marginRight: '0.5rem', color: 'var(--theme-text-500)' }}>Status:</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{
                padding: '0.5rem',
                background: 'var(--theme-elevation-100)',
                border: '1px solid var(--theme-border-color)',
                borderRadius: 'var(--style-radius-s)',
                color: 'var(--theme-text-500)',
              }}
            >
              <option value="all">All</option>
              <option value="draft">Draft</option>
              <option value="scheduled">Scheduled</option>
              <option value="sent">Sent</option>
              <option value="failed">Failed</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, marginRight: '0.5rem', color: 'var(--theme-text-500)' }}>Channel:</label>
            <select
              value={channelFilter}
              onChange={(e) => setChannelFilter(e.target.value)}
              style={{
                padding: '0.5rem',
                background: 'var(--theme-elevation-100)',
                border: '1px solid var(--theme-border-color)',
                borderRadius: 'var(--style-radius-s)',
                color: 'var(--theme-text-500)',
              }}
            >
              <option value="all">All</option>
              <option value="email">Email</option>
              <option value="sms">SMS</option>
              <option value="push">Push</option>
              <option value="in-app">In-App</option>
            </select>
          </div>
        </div>

        {status === 'loading' && <Banner type="default">Loading notifications…</Banner>}
        {status === 'error' && error && <Banner type="error">{error}</Banner>}

        {status === 'success' && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: selectedNotification ? '1fr 500px' : '1fr',
              gap: '2rem',
              alignItems: 'flex-start',
            }}
          >
            {/* Main Content */}
            <div style={{ display: 'grid', gap: '1.5rem' }}>
              {/* Channel Stats */}
              <div>
                <h2 style={{ fontSize: '1.5rem', margin: 0, marginBottom: '1rem' }}>Channel Delivery Stats</h2>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '1rem',
                  }}
                >
                  {Object.entries(channelStats).map(([channel, stats]) => (
                    <div
                      key={channel}
                      style={{
                        padding: '1.25rem',
                        background: 'var(--theme-elevation-100)',
                        border: '1px solid var(--theme-border-color)',
                        borderRadius: 'var(--style-radius-m)',
                      }}
                    >
                      <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.5rem' }}>
                        {channel === 'in-app' ? 'In-App' : channel.toUpperCase()}
                      </div>
                      <div style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--theme-text-500)', marginBottom: '0.5rem' }}>
                        {stats.total}
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.85rem' }}>
                        <span style={{ color: 'var(--theme-success-500)' }}>✓ {stats.sent}</span>
                        <span style={{ color: 'var(--theme-danger-500)' }}>✗ {stats.failed}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Error Groups */}
              {Object.keys(errorGroups).length > 0 && (
                <div>
                  <h2 style={{ fontSize: '1.5rem', margin: 0, marginBottom: '1rem' }}>Error Groups</h2>
                  <div style={{ display: 'grid', gap: '1rem' }}>
                    {Object.entries(errorGroups).map(([errorKey, notifs]) => (
                      <div
                        key={errorKey}
                        style={{
                          padding: '1rem',
                          background: 'var(--theme-danger-100)',
                          border: '1px solid var(--theme-danger-400)',
                          borderRadius: 'var(--style-radius-m)',
                        }}
                      >
                        <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--theme-danger-600)' }}>
                          {errorKey} ({notifs.length} occurrences)
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--theme-text-500)' }}>
                          Latest: {notifs[0].sentAt ? new Date(notifs[0].sentAt).toLocaleString() : 'N/A'}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Notification Timeline */}
              <div>
                <h2 style={{ fontSize: '1.5rem', margin: 0, marginBottom: '1rem' }}>Notification Timeline</h2>
                <div style={{ display: 'grid', gap: '1rem' }}>
                  {filteredNotifications.map((notif) => (
                    <div
                      key={notif.id}
                      style={{
                        background: 'var(--theme-elevation-100)',
                        border: '1px solid var(--theme-border-color)',
                        borderRadius: 'var(--style-radius-m)',
                        padding: '1.25rem',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        borderColor: selectedNotification?.id === notif.id ? 'var(--theme-success-500)' : 'var(--theme-border-color)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'var(--theme-elevation-200)'
                        e.currentTarget.style.transform = 'translateY(-2px)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'var(--theme-elevation-100)'
                        e.currentTarget.style.transform = 'translateY(0)'
                      }}
                      onClick={() => setSelectedNotification(notif)}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--theme-text-500)', marginBottom: '0.25rem' }}>
                            {notif.title}
                          </div>
                          <div style={{ fontSize: '0.85rem', color: 'var(--theme-text-400)' }}>
                            {notif.sentAt ? new Date(notif.sentAt).toLocaleString() : 'Not sent'}
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                          {notif.status && (
                            <>
                              {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                              <Pill
                                size="small"
                                {...({
                                  style: {
                                    background:
                                      notif.status === 'sent'
                                        ? 'var(--theme-success-400)'
                                        : notif.status === 'failed'
                                        ? 'var(--theme-danger-400)'
                                        : notif.status === 'scheduled'
                                        ? 'var(--theme-warning-400)'
                                        : 'var(--theme-text-400)',
                                    color: '#fff',
                                  },
                                } as any)}
                              >
                                {notif.status}
                              </Pill>
                            </>
                          )}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                        {notif.channels?.map((channel) => (
                          <>
                            {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                            <Pill
                              key={channel}
                              size="small"
                              {...({ style: { background: 'var(--theme-elevation-200)' } } as any)}
                            >
                              {channel === 'in-app' ? 'In-App' : channel}
                            </Pill>
                          </>
                        ))}
                      </div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--theme-text-500)' }}>
                        {notif.message?.substring(0, 100)}...
                      </div>
                    </div>
                  ))}
                  {filteredNotifications.length === 0 && (
                    <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--theme-text-400)', fontStyle: 'italic' }}>
                      No notifications found matching the filters.
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Detail Panel */}
            {selectedNotification && (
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
                  <h3 style={{ fontSize: '1.25rem', margin: 0 }}>Notification Details</h3>
                  <button
                    onClick={() => setSelectedNotification(null)}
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

                <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>{selectedNotification.title}</div>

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
                      Status
                    </div>
                    {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                    <Pill
                      size="small"
                      {...({
                        style: {
                          background:
                            selectedNotification.status === 'sent'
                              ? 'var(--theme-success-400)'
                              : selectedNotification.status === 'failed'
                              ? 'var(--theme-danger-400)'
                              : selectedNotification.status === 'scheduled'
                              ? 'var(--theme-warning-400)'
                              : 'var(--theme-text-400)',
                          color: '#fff',
                        },
                      } as any)}
                    >
                      {selectedNotification.status || 'draft'}
                    </Pill>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.25rem' }}>
                      Channels
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      {selectedNotification.channels?.map((channel) => (
                        <>
                          {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                          <Pill
                            key={channel}
                            size="small"
                            {...({ style: { background: 'var(--theme-elevation-200)' } } as any)}
                          >
                            {channel === 'in-app' ? 'In-App' : channel}
                          </Pill>
                        </>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.25rem' }}>
                      Sent At
                    </div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--theme-text-500)' }}>
                      {selectedNotification.sentAt ? new Date(selectedNotification.sentAt).toLocaleString() : 'Not sent'}
                    </div>
                  </div>
                  {selectedNotification.recipients && Array.isArray(selectedNotification.recipients) && selectedNotification.recipients.length > 0 && (
                    <div>
                      <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.25rem' }}>
                        Recipients
                      </div>
                      <div style={{ fontSize: '0.9rem', color: 'var(--theme-text-500)' }}>
                        {selectedNotification.recipients.length} recipient{selectedNotification.recipients.length !== 1 ? 's' : ''}
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--theme-text-500)' }}>Message</div>
                  <div
                    style={{
                      fontSize: '0.9rem',
                      lineHeight: '1.6',
                      color: 'var(--theme-text-500)',
                      padding: '1rem',
                      background: 'var(--theme-elevation-50)',
                      borderRadius: 'var(--style-radius-s)',
                    }}
                    dangerouslySetInnerHTML={{ __html: selectedNotification.message || 'No message' }}
                  />
                </div>

                {selectedNotification.payload && (
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--theme-text-500)' }}>Raw Payload</div>
                    <pre
                      style={{
                        fontSize: '0.75rem',
                        padding: '1rem',
                        background: 'var(--theme-elevation-50)',
                        borderRadius: 'var(--style-radius-s)',
                        overflow: 'auto',
                        maxHeight: '300px',
                        color: 'var(--theme-text-500)',
                      }}
                    >
                      {JSON.stringify(selectedNotification.payload, null, 2)}
                    </pre>
                  </div>
                )}

                <Link
                  href={`/admin/collections/notifications/${selectedNotification.id}`}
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
            )}
          </div>
        )}
      </div>
    </Gutter>
  )
}

export default NotificationRunLogView


