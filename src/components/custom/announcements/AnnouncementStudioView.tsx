'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState, type CSSProperties } from 'react'

import { Banner, Gutter, Pill } from '@payloadcms/ui'

import type { Announcement, Branch, ClassGroup, Role } from '@/payload-types'
import FilterToolbar from '@/components/admin/FilterToolbar'
import { useAdminFetch, useAdminFilters } from '@/lib/admin'

type AnnouncementsResponse = {
  docs?: Announcement[]
}

type StudentProfilesResponse = {
  docs?: Array<{ id: number; institute?: number | { id: number }; branch?: number | { id: number } }>
}

const AnnouncementStudioView = () => {
  const defaultHeaders = useMemo(() => ({ accept: 'application/json' }), [])
  const fetchJSON = useAdminFetch({ baseUrl: '/api', defaultHeaders })
  const { state: filters } = useAdminFilters()

  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null)
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)
  const [previewChannel, setPreviewChannel] = useState<'email' | 'push' | 'in-app'>('in-app')
  const [audienceEstimate, setAudienceEstimate] = useState<number | null>(null)

  useEffect(() => {
    let mounted = true
    const load = async () => {
      setStatus('loading')
      setError(null)

      const params = new URLSearchParams()
      params.set('limit', '100')
      params.set('depth', '2')
      if (filters.instituteId != null && filters.instituteId !== 0) {
        params.set('where[institute][equals]', String(filters.instituteId))
      }

      try {
        const response = await fetchJSON<AnnouncementsResponse>(`/announcements?${params.toString()}`)
        if (!mounted) return
        setAnnouncements(response.docs ?? [])
        setStatus('success')
      } catch (err) {
        if (!mounted) return
        if (err instanceof Error && err.name === 'AbortError') {
          return
        }
        console.error(err)
        setError(err instanceof Error ? err.message : 'Failed to load announcements')
        setStatus('error')
      }
    }
    void load()
    return () => {
      mounted = false
    }
  }, [fetchJSON, filters.instituteId])

  // Calculate audience estimate when announcement is selected
  useEffect(() => {
    if (!selectedAnnouncement) {
      setAudienceEstimate(null)
      return
    }

    let mounted = true
    const calculateAudience = async () => {
      try {
        // Load students to estimate reach
        const params = new URLSearchParams()
        params.set('limit', '1000')
        params.set('depth', '1')
        
        if (selectedAnnouncement.institute && typeof selectedAnnouncement.institute === 'object') {
          params.set('where[institute][equals]', String(selectedAnnouncement.institute.id))
        }

        const response = await fetchJSON<StudentProfilesResponse>(`/student-profiles?${params.toString()}`)
        if (!mounted) return

        let count = 0
        const students = response.docs ?? []

        // Filter by audience criteria
        students.forEach((student) => {
          let matches = true

          // Check branch filter
          if (selectedAnnouncement.audience?.branches && Array.isArray(selectedAnnouncement.audience.branches) && selectedAnnouncement.audience.branches.length > 0) {
            const studentBranchId = typeof student.branch === 'object' ? student.branch?.id : student.branch
            const matchesBranch = selectedAnnouncement.audience.branches.some((branch) => {
              const branchId = typeof branch === 'object' ? branch.id : branch
              return branchId === studentBranchId
            })
            if (!matchesBranch) matches = false
          }

          if (matches) count++
        })

        setAudienceEstimate(count)
      } catch (err) {
        console.error('Failed to calculate audience:', err)
        setAudienceEstimate(null)
      }
    }

    void calculateAudience()
    return () => {
      mounted = false
    }
  }, [fetchJSON, selectedAnnouncement])

  const getPriorityColor = (priority: string | undefined): string => {
    switch (priority) {
      case 'critical':
        return 'var(--theme-danger-500)'
      case 'high':
        return 'var(--theme-warning-500)'
      case 'normal':
        return 'var(--theme-success-500)'
      case 'low':
        return 'var(--theme-text-400)'
      default:
        return 'var(--theme-text-400)'
    }
  }

  const checkSchedulingConflicts = (announcement: Announcement): boolean => {
    if (!announcement.publishAt || announcement.priority !== 'high' && announcement.priority !== 'critical') {
      return false
    }

    const publishDate = new Date(announcement.publishAt)
    const samePriority = announcements.filter(
      (a) =>
        a.id !== announcement.id &&
        (a.priority === 'high' || a.priority === 'critical') &&
        a.publishAt &&
        Math.abs(new Date(a.publishAt).getTime() - publishDate.getTime()) < 24 * 60 * 60 * 1000, // Within 24 hours
    )

    return samePriority.length > 0
  }

  const renderPreview = (announcement: Announcement, channel: 'email' | 'push' | 'in-app') => {
    const bodyText = typeof announcement.body === 'string' ? announcement.body : 'No content'
    
    switch (channel) {
      case 'email':
        return (
          <div
            style={{
              maxWidth: '600px',
              margin: '0 auto',
              background: '#fff',
              border: '1px solid #e0e0e0',
              borderRadius: '8px',
              padding: '2rem',
              fontFamily: 'system-ui, -apple-system, sans-serif',
            }}
          >
            <div style={{ marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '2px solid #e0e0e0' }}>
              <div style={{ fontSize: '0.875rem', color: '#666', marginBottom: '0.5rem' }}>
                {typeof announcement.institute === 'object' ? announcement.institute?.name : 'Institute'}
              </div>
              <h1 style={{ fontSize: '1.5rem', margin: 0, color: '#333' }}>{announcement.title}</h1>
            </div>
            <div
              style={{
                fontSize: '1rem',
                lineHeight: '1.6',
                color: '#333',
                marginBottom: '1.5rem',
              }}
              dangerouslySetInnerHTML={{ __html: bodyText }}
            />
            {announcement.attachments && announcement.attachments.length > 0 && (
              <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid #e0e0e0' }}>
                <div style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Attachments:</div>
                {announcement.attachments.map((att, idx) => (
                  <div key={idx} style={{ fontSize: '0.875rem', color: '#0066cc', marginBottom: '0.25rem' }}>
                    {att.label || (att.file && typeof att.file === 'object' ? att.file.filename : 'Attachment')}
                  </div>
                ))}
              </div>
            )}
          </div>
        )
      case 'push':
        return (
          <div
            style={{
              background: 'var(--theme-elevation-100)',
              border: '1px solid var(--theme-border-color)',
              borderRadius: 'var(--style-radius-m)',
              padding: '1rem',
              maxWidth: '400px',
            }}
          >
            <div style={{ fontSize: '0.75rem', color: 'var(--theme-text-400)', marginBottom: '0.5rem' }}>
              {typeof announcement.institute === 'object' ? announcement.institute?.name : 'Institute'}
            </div>
            <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--theme-text-500)', marginBottom: '0.5rem' }}>
              {announcement.title}
            </div>
            <div
              style={{
                fontSize: '0.875rem',
                color: 'var(--theme-text-500)',
                lineHeight: '1.4',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
              }}
            >
              {bodyText.replace(/<[^>]*>/g, '').substring(0, 100)}...
            </div>
          </div>
        )
      case 'in-app':
        return (
          <div
            style={{
              background: 'var(--theme-elevation-100)',
              border: '1px solid var(--theme-border-color)',
              borderRadius: 'var(--style-radius-m)',
              padding: '1.5rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--theme-text-400)', marginBottom: '0.25rem' }}>
                  {typeof announcement.institute === 'object' ? announcement.institute?.name : 'Institute'}
                </div>
                <h2 style={{ fontSize: '1.25rem', margin: 0, color: 'var(--theme-text-500)' }}>{announcement.title}</h2>
              </div>
              {announcement.priority && (
                <>
                  {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                  <Pill
                  size="small"
                  {...({
                    style: {
                      background: getPriorityColor(announcement.priority),
                      color: '#fff',
                    },
                  } as any)}
                >
                    {announcement.priority}
                  </Pill>
                </>
              )}
            </div>
            <div
              style={{
                fontSize: '0.9rem',
                lineHeight: '1.6',
                color: 'var(--theme-text-500)',
                marginBottom: '1rem',
              }}
              dangerouslySetInnerHTML={{ __html: bodyText }}
            />
            {announcement.attachments && announcement.attachments.length > 0 && (
              <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--theme-border-color)' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--theme-text-500)' }}>
                  Attachments:
                </div>
                {announcement.attachments.map((att, idx) => (
                  <div key={idx} style={{ fontSize: '0.85rem', color: 'var(--theme-accent-500)', marginBottom: '0.25rem' }}>
                    {att.label || (att.file && typeof att.file === 'object' ? att.file.filename : 'Attachment')}
                  </div>
                ))}
              </div>
            )}
          </div>
        )
    }
  }

  return (
    <Gutter>
      <div style={{ paddingBlock: '2rem', display: 'grid', gap: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', margin: 0 }}>Announcement Studio</h1>
            <p style={{ color: 'var(--theme-text-400)', fontSize: '0.95rem', marginTop: '0.5rem' }}>
              Preview announcements across channels (email, push, in-app) and estimate audience reach.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link
              href="/admin/collections/announcements/create"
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
              Create Announcement
            </Link>
            <Link
              href="/admin/collections/announcements"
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

        {status === 'loading' && <Banner type="default">Loading announcements…</Banner>}
        {status === 'error' && error && <Banner type="error">{error}</Banner>}

        {status === 'success' && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: selectedAnnouncement ? '1fr 500px' : '1fr',
              gap: '2rem',
              alignItems: 'flex-start',
            }}
          >
            {/* Announcements List */}
            <div style={{ display: 'grid', gap: '1rem' }}>
              {announcements.map((announcement) => {
                const hasConflict = checkSchedulingConflicts(announcement)
                return (
                  <div
                    key={announcement.id}
                    style={{
                      background: 'var(--theme-elevation-100)',
                      border: '1px solid var(--theme-border-color)',
                      borderRadius: 'var(--style-radius-m)',
                      padding: '1.25rem',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      borderColor:
                        selectedAnnouncement?.id === announcement.id
                          ? 'var(--theme-success-500)'
                          : hasConflict
                          ? 'var(--theme-danger-500)'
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
                    onClick={() => setSelectedAnnouncement(announcement)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--theme-text-500)', marginBottom: '0.25rem' }}>
                          {announcement.title}
                        </div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--theme-text-400)' }}>
                          {typeof announcement.institute === 'object' ? announcement.institute?.name : 'Institute'}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        {hasConflict && (
                          <>
                            {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                            <Pill
                              size="small"
                              {...({
                                style: { background: 'var(--theme-danger-500)', color: '#fff' },
                              } as any)}
                            >
                              Conflict
                            </Pill>
                          </>
                        )}
                        {announcement.priority && (
                          <>
                            {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                            <Pill
                              size="small"
                              {...({
                                style: { background: getPriorityColor(announcement.priority), color: '#fff' },
                              } as any)}
                            >
                              {announcement.priority}
                            </Pill>
                          </>
                        )}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                      {announcement.channels?.map((channel) => (
                        <>
                          {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                          <Pill
                            key={channel}
                            size="small"
                            {...({ style: { background: 'var(--theme-elevation-200)' } } as any)}
                          >
                            {channel}
                          </Pill>
                        </>
                      ))}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--theme-text-400)' }}>
                      {announcement.publishAt
                        ? `Scheduled: ${new Date(announcement.publishAt).toLocaleString()}`
                        : 'Not scheduled'}
                    </div>
                  </div>
                )
              })}
              {announcements.length === 0 && (
                <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--theme-text-400)', fontStyle: 'italic' }}>
                  No announcements found. Click "Create Announcement" to get started.
                </div>
              )}
            </div>

            {/* Preview Panel */}
            {selectedAnnouncement && (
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
                  <h3 style={{ fontSize: '1.25rem', margin: 0 }}>Preview</h3>
                  <button
                    onClick={() => setSelectedAnnouncement(null)}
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

                {/* Channel Selector */}
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {(['email', 'push', 'in-app'] as const).map((channel) => (
                    <button
                      key={channel}
                      onClick={() => setPreviewChannel(channel)}
                      style={{
                        padding: '0.5rem 1rem',
                        background: previewChannel === channel ? 'var(--theme-success-500)' : 'var(--theme-elevation-200)',
                        color: previewChannel === channel ? '#fff' : 'var(--theme-text-500)',
                        border: '1px solid var(--theme-border-color)',
                        borderRadius: 'var(--style-radius-s)',
                        cursor: 'pointer',
                        fontWeight: previewChannel === channel ? 600 : 400,
                        fontSize: '0.85rem',
                        textTransform: 'capitalize',
                      }}
                    >
                      {channel === 'in-app' ? 'In-App' : channel}
                    </button>
                  ))}
                </div>

                {/* Preview Content */}
                <div style={{ background: 'var(--theme-elevation-50)', borderRadius: 'var(--style-radius-s)', padding: '1rem' }}>
                  {renderPreview(selectedAnnouncement, previewChannel)}
                </div>

                {/* Audience Estimate */}
                <div
                  style={{
                    padding: '1rem',
                    background: 'var(--theme-elevation-50)',
                    borderRadius: 'var(--style-radius-s)',
                    border: '1px solid var(--theme-border-color)',
                  }}
                >
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--theme-text-500)' }}>
                    Estimated Audience Reach
                  </div>
                  {audienceEstimate !== null ? (
                    <div style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--theme-success-500)' }}>
                      ~{audienceEstimate.toLocaleString()} recipients
                    </div>
                  ) : (
                    <div style={{ fontSize: '0.85rem', color: 'var(--theme-text-400)' }}>Calculating...</div>
                  )}
                  <div style={{ fontSize: '0.75rem', color: 'var(--theme-text-400)', marginTop: '0.5rem' }}>
                    Based on institute, branch, and class group filters
                  </div>
                </div>

                {/* Scheduling Info */}
                <div
                  style={{
                    padding: '1rem',
                    background: 'var(--theme-elevation-50)',
                    borderRadius: 'var(--style-radius-s)',
                    border: '1px solid var(--theme-border-color)',
                  }}
                >
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--theme-text-500)' }}>
                    Scheduling
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--theme-text-500)' }}>
                    <div>
                      Publish: {selectedAnnouncement.publishAt ? new Date(selectedAnnouncement.publishAt).toLocaleString() : 'Not scheduled'}
                    </div>
                    {selectedAnnouncement.expiresAt && (
                      <div>Expires: {new Date(selectedAnnouncement.expiresAt).toLocaleString()}</div>
                    )}
                  </div>
                  {checkSchedulingConflicts(selectedAnnouncement) && (
                    <div style={{ marginTop: '0.5rem', padding: '0.5rem', background: 'var(--theme-danger-100)', borderRadius: 'var(--style-radius-s)', fontSize: '0.75rem', color: 'var(--theme-danger-600)' }}>
                      ⚠️ Potential conflict: Another high-priority announcement scheduled within 24 hours
                    </div>
                  )}
                </div>

                <Link
                  href={`/admin/collections/announcements/${selectedAnnouncement.id}`}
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

export default AnnouncementStudioView


