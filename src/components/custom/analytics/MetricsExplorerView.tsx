'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState, type CSSProperties } from 'react'

import { Banner, Gutter, Pill } from '@payloadcms/ui'

import type { ActivityLog, MetricsSnapshot } from '@/payload-types'
import FilterToolbar from '@/components/admin/FilterToolbar'
import { useAdminFetch, useAdminFilters } from '@/lib/admin'

type MetricsSnapshotsResponse = {
  docs?: MetricsSnapshot[]
}

type ActivityLogsResponse = {
  docs?: ActivityLog[]
}

const MetricsExplorerView = () => {
  const defaultHeaders = useMemo(() => ({ accept: 'application/json' }), [])
  const fetchJSON = useAdminFetch({ baseUrl: '/api', defaultHeaders })
  const { state: filters } = useAdminFilters()

  const [activeTab, setActiveTab] = useState<'metrics' | 'audit'>('metrics')
  const [metricsSnapshots, setMetricsSnapshots] = useState<MetricsSnapshot[]>([])
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([])
  const [selectedSnapshot, setSelectedSnapshot] = useState<MetricsSnapshot | null>(null)
  const [selectedLog, setSelectedLog] = useState<ActivityLog | null>(null)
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
      params.set('sort', '-snapshotDate')

      try {
        const response = await fetchJSON<MetricsSnapshotsResponse>(`/metrics-snapshots?${params.toString()}`)
        if (!mounted) return
        setMetricsSnapshots(response.docs ?? [])
        setStatus('success')
      } catch (err) {
        if (!mounted) return
        if (err instanceof Error && err.name === 'AbortError') {
          return
        }
        console.error(err)
        setError(err instanceof Error ? err.message : 'Failed to load metrics')
        setStatus('error')
      }
    }
    void load()
    return () => {
      mounted = false
    }
  }, [fetchJSON])

  useEffect(() => {
    if (activeTab !== 'audit') return

    let mounted = true
    const load = async () => {
      const params = new URLSearchParams()
      params.set('limit', '100')
      params.set('depth', '2')
      params.set('sort', '-createdAt')

      try {
        const response = await fetchJSON<ActivityLogsResponse>(`/activity-logs?${params.toString()}`)
        if (!mounted) return
        setActivityLogs(response.docs ?? [])
      } catch (err) {
        if (!mounted) return
        if (err instanceof Error && err.name === 'AbortError') {
          return
        }
        console.error('Failed to load activity logs:', err)
      }
    }
    void load()
    return () => {
      mounted = false
    }
  }, [fetchJSON, activeTab])

  // Group metrics by type
  const metricsByType = useMemo(() => {
    const groups: { [type: string]: MetricsSnapshot[] } = {}
    metricsSnapshots.forEach((snapshot) => {
      const type = snapshot.type || 'unknown'
      if (!groups[type]) groups[type] = []
      groups[type].push(snapshot)
    })
    return groups
  }, [metricsSnapshots])

  // Group activity logs by module
  const logsByModule = useMemo(() => {
    const groups: { [module: string]: ActivityLog[] } = {}
    activityLogs.forEach((log) => {
      const module = log.module || 'system'
      if (!groups[module]) groups[module] = []
      groups[module].push(log)
    })
    return groups
  }, [activityLogs])

  const renderMetricsVisualization = (snapshot: MetricsSnapshot) => {
    if (!snapshot.data || typeof snapshot.data !== 'object') {
      return <div style={{ fontSize: '0.85rem', color: 'var(--theme-text-400)' }}>No data available</div>
    }

    const data = snapshot.data as any

    // Try to render as key-value pairs or simple charts
    return (
      <div style={{ display: 'grid', gap: '1rem' }}>
        {Object.entries(data).map(([key, value]) => (
          <div
            key={key}
            style={{
              padding: '1rem',
              background: 'var(--theme-elevation-50)',
              borderRadius: 'var(--style-radius-s)',
              border: '1px solid var(--theme-border-color)',
            }}
          >
            <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.5rem' }}>
              {key}
            </div>
            {typeof value === 'number' ? (
              <div style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>{value.toLocaleString()}</div>
            ) : typeof value === 'object' ? (
              <pre style={{ fontSize: '0.75rem', color: 'var(--theme-text-500)', overflow: 'auto' }}>
                {JSON.stringify(value, null, 2)}
              </pre>
            ) : (
              <div style={{ fontSize: '0.9rem', color: 'var(--theme-text-500)' }}>{String(value)}</div>
            )}
          </div>
        ))}
      </div>
    )
  }

  return (
    <Gutter>
      <div style={{ paddingBlock: '2rem', display: 'grid', gap: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', margin: 0 }}>Metrics Explorer & Audit Stream</h1>
            <p style={{ color: 'var(--theme-text-400)', fontSize: '0.95rem', marginTop: '0.5rem' }}>
              Visualize metrics snapshots and track activity logs with diff highlighting.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link
              href="/admin/collections/metrics-snapshots"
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

        {/* Tab Selector */}
        <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid var(--theme-border-color)' }}>
          {(['metrics', 'audit'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '0.75rem 1.5rem',
                background: 'transparent',
                border: 'none',
                borderBottom: activeTab === tab ? '3px solid var(--theme-success-500)' : '3px solid transparent',
                color: activeTab === tab ? 'var(--theme-text-500)' : 'var(--theme-text-400)',
                fontWeight: activeTab === tab ? 600 : 400,
                fontSize: '0.9rem',
                textTransform: 'capitalize',
                cursor: 'pointer',
              }}
            >
              {tab === 'metrics' ? 'Metrics Explorer' : 'Audit Stream'}
            </button>
          ))}
        </div>

        {status === 'loading' && <Banner type="default">Loading data…</Banner>}
        {status === 'error' && error && <Banner type="error">{error}</Banner>}

        {status === 'success' && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: (activeTab === 'metrics' && selectedSnapshot) || (activeTab === 'audit' && selectedLog) ? '1fr 500px' : '1fr',
              gap: '2rem',
              alignItems: 'flex-start',
            }}
          >
            {/* Main Content */}
            {activeTab === 'metrics' ? (
              <div style={{ display: 'grid', gap: '1.5rem' }}>
                {Object.entries(metricsByType).map(([type, snapshots]) => (
                  <div key={type}>
                    <h2 style={{ fontSize: '1.5rem', margin: 0, marginBottom: '1rem', textTransform: 'capitalize' }}>{type} Metrics</h2>
                    <div style={{ display: 'grid', gap: '1rem' }}>
                      {snapshots.map((snapshot) => (
                        <div
                          key={snapshot.id}
                          style={{
                            background: 'var(--theme-elevation-100)',
                            border: '1px solid var(--theme-border-color)',
                            borderRadius: 'var(--style-radius-m)',
                            padding: '1.25rem',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            borderColor: selectedSnapshot?.id === snapshot.id ? 'var(--theme-success-500)' : 'var(--theme-border-color)',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'var(--theme-elevation-200)'
                            e.currentTarget.style.transform = 'translateY(-2px)'
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'var(--theme-elevation-100)'
                            e.currentTarget.style.transform = 'translateY(0)'
                          }}
                          onClick={() => setSelectedSnapshot(snapshot)}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                            <div>
                              <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--theme-text-500)', marginBottom: '0.25rem' }}>
                                {snapshot.type}
                              </div>
                              <div style={{ fontSize: '0.85rem', color: 'var(--theme-text-400)' }}>
                                {snapshot.snapshotDate ? new Date(snapshot.snapshotDate).toLocaleDateString() : 'No date'}
                                {snapshot.institute && typeof snapshot.institute === 'object' && ` • ${snapshot.institute.name}`}
                              </div>
                            </div>
                            {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                            <Pill
                              size="small"
                              {...({ style: { background: 'var(--theme-elevation-200)' } } as any)}
                            >
                              {snapshot.type}
                            </Pill>
                          </div>
                          {snapshot.data && typeof snapshot.data === 'object' && (
                            <div style={{ fontSize: '0.85rem', color: 'var(--theme-text-400)' }}>
                              {Object.keys(snapshot.data).length} metric{Object.keys(snapshot.data).length !== 1 ? 's' : ''}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
                {metricsSnapshots.length === 0 && (
                  <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--theme-text-400)', fontStyle: 'italic' }}>
                    No metrics snapshots found.
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '1rem' }}>
                {Object.entries(logsByModule).map(([module, logs]) => (
                  <div key={module}>
                    <h2 style={{ fontSize: '1.5rem', margin: 0, marginBottom: '1rem', textTransform: 'capitalize' }}>{module} Activity</h2>
                    <div style={{ display: 'grid', gap: '0.75rem' }}>
                      {logs.map((log) => (
                        <div
                          key={log.id}
                          style={{
                            background: 'var(--theme-elevation-100)',
                            border: '1px solid var(--theme-border-color)',
                            borderRadius: 'var(--style-radius-m)',
                            padding: '1rem',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            borderColor: selectedLog?.id === log.id ? 'var(--theme-success-500)' : 'var(--theme-border-color)',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'var(--theme-elevation-200)'
                            e.currentTarget.style.transform = 'translateY(-2px)'
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'var(--theme-elevation-100)'
                            e.currentTarget.style.transform = 'translateY(0)'
                          }}
                          onClick={() => setSelectedLog(log)}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                            <div>
                              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--theme-text-500)', marginBottom: '0.25rem' }}>
                                {log.action}
                              </div>
                              <div style={{ fontSize: '0.75rem', color: 'var(--theme-text-400)' }}>
                                {log.module} • {log.createdAt ? new Date(log.createdAt).toLocaleString() : 'No date'}
                              </div>
                            </div>
                            {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                            <Pill
                              size="small"
                              {...({ style: { background: 'var(--theme-elevation-200)' } } as any)}
                            >
                              {log.module}
                            </Pill>
                          </div>
                          {log.actor && typeof log.actor === 'object' && (
                            <div style={{ fontSize: '0.75rem', color: 'var(--theme-text-400)' }}>
                              By: {log.actor.displayName ?? log.actor.email ?? 'Unknown'}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
                {activityLogs.length === 0 && (
                  <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--theme-text-400)', fontStyle: 'italic' }}>
                    No activity logs found.
                  </div>
                )}
              </div>
            )}

            {/* Detail Panel */}
            {activeTab === 'metrics' && selectedSnapshot && (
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
                  <h3 style={{ fontSize: '1.25rem', margin: 0 }}>Metrics Details</h3>
                  <button
                    onClick={() => setSelectedSnapshot(null)}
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

                <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>{selectedSnapshot.type}</div>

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
                      Snapshot Date
                    </div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--theme-text-500)' }}>
                      {selectedSnapshot.snapshotDate ? new Date(selectedSnapshot.snapshotDate).toLocaleString() : 'No date'}
                    </div>
                  </div>
                  {selectedSnapshot.institute && typeof selectedSnapshot.institute === 'object' && (
                    <div>
                      <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.25rem' }}>
                        Institute
                      </div>
                      <div style={{ fontSize: '0.9rem', color: 'var(--theme-text-500)' }}>{selectedSnapshot.institute.name}</div>
                    </div>
                  )}
                </div>

                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.75rem', color: 'var(--theme-text-500)' }}>
                    Metrics Visualization
                  </div>
                  {renderMetricsVisualization(selectedSnapshot)}
                </div>

                {selectedSnapshot.data && (
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--theme-text-500)' }}>Raw JSON</div>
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
                      {JSON.stringify(selectedSnapshot.data, null, 2)}
                    </pre>
                  </div>
                )}

                <Link
                  href={`/admin/collections/metrics-snapshots/${selectedSnapshot.id}`}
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

            {activeTab === 'audit' && selectedLog && (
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
                  <h3 style={{ fontSize: '1.25rem', margin: 0 }}>Activity Log Details</h3>
                  <button
                    onClick={() => setSelectedLog(null)}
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

                <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>{selectedLog.action}</div>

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
                      Module
                    </div>
                    {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                    <Pill
                      size="small"
                      {...({ style: { background: 'var(--theme-elevation-200)' } } as any)}
                    >
                      {selectedLog.module || 'system'}
                    </Pill>
                  </div>
                  {selectedLog.actor && typeof selectedLog.actor === 'object' && (
                    <div>
                      <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.25rem' }}>
                        Actor
                      </div>
                      <div style={{ fontSize: '0.9rem', color: 'var(--theme-text-500)' }}>
                        {selectedLog.actor.displayName ?? selectedLog.actor.email ?? 'Unknown'}
                      </div>
                    </div>
                  )}
                  <div>
                    <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.25rem' }}>
                      Timestamp
                    </div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--theme-text-500)' }}>
                      {selectedLog.createdAt ? new Date(selectedLog.createdAt).toLocaleString() : 'No date'}
                    </div>
                  </div>
                  {selectedLog.targetCollection && (
                    <div>
                      <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.25rem' }}>
                        Target Collection
                      </div>
                      <div style={{ fontSize: '0.9rem', color: 'var(--theme-text-500)' }}>{selectedLog.targetCollection}</div>
                    </div>
                  )}
                  {selectedLog.targetId && (
                    <div>
                      <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.25rem' }}>
                        Target ID
                      </div>
                      <div style={{ fontSize: '0.9rem', color: 'var(--theme-text-500)' }}>{selectedLog.targetId}</div>
                    </div>
                  )}
                </div>

                {selectedLog.details && (
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--theme-text-500)' }}>
                      Change Details (Diff)
                    </div>
                    <pre
                      style={{
                        fontSize: '0.75rem',
                        padding: '1rem',
                        background: 'var(--theme-elevation-50)',
                        borderRadius: 'var(--style-radius-s)',
                        overflow: 'auto',
                        maxHeight: '400px',
                        color: 'var(--theme-text-500)',
                      }}
                    >
                      {JSON.stringify(selectedLog.details, null, 2)}
                    </pre>
                  </div>
                )}

                <Link
                  href={`/admin/collections/activity-logs/${selectedLog.id}`}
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
                  View in Standard View
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </Gutter>
  )
}

export default MetricsExplorerView


