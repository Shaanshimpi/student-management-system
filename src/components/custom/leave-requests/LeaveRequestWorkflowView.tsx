'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState, type CSSProperties } from 'react'

import { Banner, Gutter, Pill } from '@payloadcms/ui'

import type { LeaveRequest } from '@/payload-types'
import { useAdminFetch, useAdminFilters } from '@/lib/admin'

type LeaveRequestsResponse = {
  docs?: LeaveRequest[]
}

type SLAStatus = {
  hoursRemaining: number
  isBreached: boolean
  isUrgent: boolean
}

const calculateSLA = (createdAt: string | Date | undefined): SLAStatus => {
  if (!createdAt) {
    return { hoursRemaining: 0, isBreached: false, isUrgent: false }
  }

  const created = new Date(createdAt)
  const now = new Date()
  const hoursElapsed = (now.getTime() - created.getTime()) / (1000 * 60 * 60)
  const slaHours = 48 // 48-hour SLA for leave requests
  const hoursRemaining = slaHours - hoursElapsed

  return {
    hoursRemaining: Math.max(0, hoursRemaining),
    isBreached: hoursRemaining < 0,
    isUrgent: hoursRemaining > 0 && hoursRemaining <= 12,
  }
}

const formatTimeRemaining = (hours: number): string => {
  if (hours < 0) {
    const overdue = Math.abs(hours)
    if (overdue < 24) return `${Math.floor(overdue)}h overdue`
    return `${Math.floor(overdue / 24)}d overdue`
  }
  if (hours < 24) return `${Math.floor(hours)}h remaining`
  return `${Math.floor(hours / 24)}d ${Math.floor(hours % 24)}h remaining`
}

const boardStyle: CSSProperties = {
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

const LeaveRequestWorkflowView = () => {
  const defaultHeaders = useMemo(() => ({ accept: 'application/json' }), [])
  const fetchJSON = useAdminFetch({ baseUrl: '/api', defaultHeaders })
  const { state: filters } = useAdminFilters()

  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([])
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null)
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
      // Note: LeaveRequests doesn't have direct institute/branch fields
      // They are accessed through student/mentor/staff relationships
      // We'll filter client-side if needed

      try {
        const response = await fetchJSON<LeaveRequestsResponse>(`/leave-requests?${params.toString()}`)
        if (!mounted) return
        
        // Filter client-side by institute/branch if needed
        let filteredRequests = response.docs ?? []
        if (filters.instituteId || filters.branchId) {
          filteredRequests = filteredRequests.filter((request) => {
            // Check through student relationship
            if (request.requesterType === 'student' && typeof request.student === 'object' && request.student) {
              const student = request.student
              if (filters.instituteId) {
                const studentInstituteId =
                  typeof student.institute === 'object' ? student.institute?.id : typeof student.institute === 'number' ? student.institute : null
                if (studentInstituteId !== filters.instituteId) return false
              }
              if (filters.branchId) {
                const studentBranchId =
                  typeof student.branch === 'object' ? student.branch?.id : typeof student.branch === 'number' ? student.branch : null
                if (studentBranchId !== filters.branchId) return false
              }
              return true
            }
            // Check through mentor relationship
            if (request.requesterType === 'mentor' && typeof request.mentor === 'object' && request.mentor) {
              const mentor = request.mentor
              if (filters.instituteId) {
                const mentorInstituteId =
                  typeof mentor.primaryInstitute === 'object' ? mentor.primaryInstitute?.id : typeof mentor.primaryInstitute === 'number' ? mentor.primaryInstitute : null
                if (mentorInstituteId !== filters.instituteId) return false
              }
              if (filters.branchId) {
                const mentorBranchId =
                  typeof mentor.primaryBranch === 'object' ? mentor.primaryBranch?.id : typeof mentor.primaryBranch === 'number' ? mentor.primaryBranch : null
                if (mentorBranchId !== filters.branchId) return false
              }
              return true
            }
            // Check through staff relationship
            if (request.requesterType === 'staff' && typeof request.staff === 'object' && request.staff) {
              const staff = request.staff
              if (filters.instituteId) {
                const staffInstituteId =
                  typeof staff.institute === 'object' ? staff.institute?.id : typeof staff.institute === 'number' ? staff.institute : null
                if (staffInstituteId !== filters.instituteId) return false
              }
              if (filters.branchId) {
                const staffBranchId =
                  typeof staff.branch === 'object' ? staff.branch?.id : typeof staff.branch === 'number' ? staff.branch : null
                if (staffBranchId !== filters.branchId) return false
              }
              return true
            }
            // If no matching requester type or filters don't apply, include it
            return true
          })
        }
        
        setLeaveRequests(filteredRequests)
        setStatus('success')
      } catch (err) {
        if (!mounted) return
        // Suppress AbortError - it's expected when component unmounts or filters change
        if (err && typeof err === 'object' && 'name' in err && err.name === 'AbortError') {
          return
        }
        console.error(err)
        setError(err instanceof Error ? err.message : 'Failed to load leave requests')
        setStatus('error')
      }
    }
    void load()
    return () => {
      mounted = false
    }
  }, [fetchJSON, filters.instituteId, filters.branchId])

  const groupedByStatus = useMemo(() => {
    const groups: {
      pending: LeaveRequest[]
      approved: LeaveRequest[]
      rejected: LeaveRequest[]
      escalated: LeaveRequest[]
    } = {
      pending: [],
      approved: [],
      rejected: [],
      escalated: [],
    }

    leaveRequests.forEach((request) => {
      const status = request.status ?? 'pending'
      if (status in groups) {
        groups[status as keyof typeof groups].push(request)
      }
    })

    return groups
  }, [leaveRequests])

  const getRequesterName = (request: LeaveRequest): string => {
    if (request.requesterType === 'student' && typeof request.student === 'object' && request.student) {
      return request.student.displayName ?? request.student.admissionNumber ?? 'Student'
    }
    if (request.requesterType === 'mentor' && typeof request.mentor === 'object' && request.mentor) {
      const mentor = request.mentor
      if (mentor.user && typeof mentor.user === 'object') {
        return mentor.user.displayName ?? mentor.user.email ?? 'Mentor'
      }
      return 'Mentor'
    }
    if (request.requesterType === 'staff' && typeof request.staff === 'object' && request.staff) {
      const staff = request.staff
      if (staff.user && typeof staff.user === 'object') {
        return staff.user.displayName ?? staff.user.email ?? 'Staff'
      }
      return 'Staff'
    }
    return 'Unknown'
  }

  return (
    <Gutter>
      <div style={{ paddingBlock: '2rem', display: 'grid', gap: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', margin: 0 }}>Leave Request Workflow</h1>
            <p style={{ color: 'var(--theme-text-400)', fontSize: '0.95rem', marginTop: '0.5rem' }}>
              Track and manage leave requests with SLA monitoring. Click a card to view details.
            </p>
          </div>
          <Link
            href="/admin/collections/leave-requests"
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

        {status === 'loading' && <Banner type="default">Loading leave requests…</Banner>}
        {status === 'error' && error && <Banner type="error">{error}</Banner>}

        {status === 'success' && (
          <div style={boardStyle}>
            {/* Pending Column */}
            <div style={columnStyle}>
              <div style={columnHeaderStyle}>
                <span>Pending</span>
                {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                <Pill
                  size="small"
                  {...({ style: { background: 'var(--theme-warning-400)', color: '#fff' } } as any)}
                >
                  {groupedByStatus.pending.length}
                </Pill>
              </div>
              {groupedByStatus.pending.map((request) => {
                const sla = calculateSLA(request.createdAt)
                return (
                  <div
                    key={request.id}
                    style={cardStyle}
                    onClick={() => setSelectedRequest(request)}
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
                    <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>
                      {request.subject}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--theme-text-400)' }}>
                      {getRequesterName(request)}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--theme-text-300)' }}>
                      {request.startDate
                        ? new Date(request.startDate).toLocaleDateString()
                        : '—'}
                      {request.endDate
                        ? ` - ${new Date(request.endDate).toLocaleDateString()}`
                        : ''}
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
                      {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                      <Pill
                        size="small"
                        {...({
                          style: {
                            background: sla.isBreached
                              ? 'var(--theme-danger-400)'
                              : sla.isUrgent
                              ? 'var(--theme-warning-400)'
                              : 'var(--theme-success-400)',
                            color: '#fff',
                            fontSize: '0.7rem',
                          },
                        } as any)}
                      >
                        {formatTimeRemaining(sla.hoursRemaining)}
                      </Pill>
                      {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                      <Pill
                        size="small"
                        {...({ style: { background: 'var(--theme-elevation-200)', fontSize: '0.7rem' } } as any)}
                      >
                        {request.requesterType}
                      </Pill>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Approved Column */}
            <div style={columnStyle}>
              <div style={columnHeaderStyle}>
                <span>Approved</span>
                {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                <Pill
                  size="small"
                  {...({ style: { background: 'var(--theme-success-400)', color: '#fff' } } as any)}
                >
                  {groupedByStatus.approved.length}
                </Pill>
              </div>
              {groupedByStatus.approved.map((request) => (
                <div
                  key={request.id}
                  style={cardStyle}
                  onClick={() => setSelectedRequest(request)}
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
                  <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>
                    {request.subject}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--theme-text-400)' }}>
                    {getRequesterName(request)}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--theme-text-300)' }}>
                    {request.startDate
                      ? new Date(request.startDate).toLocaleDateString()
                      : '—'}
                    {request.endDate ? ` - ${new Date(request.endDate).toLocaleDateString()}` : ''}
                  </div>
                </div>
              ))}
            </div>

            {/* Rejected Column */}
            <div style={columnStyle}>
              <div style={columnHeaderStyle}>
                <span>Rejected</span>
                {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                <Pill
                  size="small"
                  {...({ style: { background: 'var(--theme-danger-400)', color: '#fff' } } as any)}
                >
                  {groupedByStatus.rejected.length}
                </Pill>
              </div>
              {groupedByStatus.rejected.map((request) => (
                <div
                  key={request.id}
                  style={cardStyle}
                  onClick={() => setSelectedRequest(request)}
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
                  <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>
                    {request.subject}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--theme-text-400)' }}>
                    {getRequesterName(request)}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--theme-text-300)' }}>
                    {request.startDate
                      ? new Date(request.startDate).toLocaleDateString()
                      : '—'}
                    {request.endDate ? ` - ${new Date(request.endDate).toLocaleDateString()}` : ''}
                  </div>
                </div>
              ))}
            </div>

            {/* Escalated Column */}
            <div style={columnStyle}>
              <div style={columnHeaderStyle}>
                <span>Escalated</span>
                {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                <Pill
                  size="small"
                  {...({ style: { background: 'var(--theme-danger-500)', color: '#fff' } } as any)}
                >
                  {groupedByStatus.escalated.length}
                </Pill>
              </div>
              {groupedByStatus.escalated.map((request) => (
                <div
                  key={request.id}
                  style={cardStyle}
                  onClick={() => setSelectedRequest(request)}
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
                  <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>
                    {request.subject}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--theme-text-400)' }}>
                    {getRequesterName(request)}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--theme-text-300)' }}>
                    {request.startDate
                      ? new Date(request.startDate).toLocaleDateString()
                      : '—'}
                    {request.endDate ? ` - ${new Date(request.endDate).toLocaleDateString()}` : ''}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Drawer Panel */}
        {selectedRequest && (
          <div
            style={{
              position: 'fixed',
              right: 0,
              top: 0,
              bottom: 0,
              width: '400px',
              background: 'var(--theme-elevation-100)',
              borderLeft: '1px solid var(--theme-border-color)',
              boxShadow: 'var(--theme-elevation-400)',
              zIndex: 1000,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                padding: '1.5rem',
                borderBottom: '1px solid var(--theme-border-color)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Request Details</h2>
              <button
                onClick={() => setSelectedRequest(null)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  fontSize: '1.5rem',
                  cursor: 'pointer',
                  color: 'var(--theme-text-400)',
                  padding: '0.25rem 0.5rem',
                }}
              >
                ×
              </button>
            </div>
            <div style={{ padding: '1.5rem', overflowY: 'auto', flex: 1 }}>
              <div style={{ display: 'grid', gap: '1rem' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.5rem' }}>
                    Subject
                  </div>
                  <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>
                    {selectedRequest.subject}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.5rem' }}>
                    Requester
                  </div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--theme-text-500)' }}>
                    {getRequesterName(selectedRequest)}
                    {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                    <Pill
                      size="small"
                      {...({ style: { marginLeft: '0.5rem', background: 'var(--theme-elevation-200)' } } as any)}
                    >
                      {selectedRequest.requesterType}
                    </Pill>
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.5rem' }}>
                    Dates
                  </div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--theme-text-500)' }}>
                    {selectedRequest.startDate
                      ? new Date(selectedRequest.startDate).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })
                      : '—'}
                    {selectedRequest.endDate
                      ? ` - ${new Date(selectedRequest.endDate).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}`
                      : ''}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.5rem' }}>
                    Reason
                  </div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--theme-text-500)', whiteSpace: 'pre-wrap' }}>
                    {selectedRequest.reason}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.5rem' }}>
                    Status
                  </div>
                  {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                  <Pill
                    size="small"
                    {...({
                      style: {
                        background:
                          selectedRequest.status === 'approved'
                            ? 'var(--theme-success-400)'
                            : selectedRequest.status === 'rejected'
                            ? 'var(--theme-danger-400)'
                            : selectedRequest.status === 'escalated'
                            ? 'var(--theme-danger-500)'
                            : 'var(--theme-warning-400)',
                        color: '#fff',
                      },
                    } as any)}
                  >
                    {selectedRequest.status ?? 'pending'}
                  </Pill>
                </div>

                {selectedRequest.createdAt && (
                  <div>
                    <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.5rem' }}>
                      SLA Status
                    </div>
                    {(() => {
                      const sla = calculateSLA(selectedRequest.createdAt)
                      return (
                        <>
                          {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                          <Pill
                            size="small"
                            {...({
                              style: {
                                background: sla.isBreached
                                  ? 'var(--theme-danger-400)'
                                  : sla.isUrgent
                                  ? 'var(--theme-warning-400)'
                                  : 'var(--theme-success-400)',
                                color: '#fff',
                              },
                            } as any)}
                          >
                            {formatTimeRemaining(sla.hoursRemaining)}
                          </Pill>
                        </>
                      )
                    })()}
                  </div>
                )}

                {selectedRequest.approvals && selectedRequest.approvals.length > 0 && (
                  <div>
                    <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.5rem' }}>
                      Approval History
                    </div>
                    <div style={{ display: 'grid', gap: '0.75rem' }}>
                      {selectedRequest.approvals.map((approval, idx) => {
                        const reviewer =
                          approval.reviewer && typeof approval.reviewer === 'object'
                            ? approval.reviewer.user && typeof approval.reviewer.user === 'object'
                              ? approval.reviewer.user.displayName ?? approval.reviewer.user.email
                              : 'Reviewer'
                            : 'Reviewer'
                        return (
                          <div
                            key={idx}
                            style={{
                              padding: '0.75rem',
                              background: 'var(--theme-elevation-50)',
                              borderRadius: 'var(--style-radius-s)',
                              border: '1px solid var(--theme-border-color)',
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>
                                {reviewer}
                              </div>
                              {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                              <Pill
                                size="small"
                                {...({
                                  style: {
                                    background:
                                      approval.status === 'approved'
                                        ? 'var(--theme-success-400)'
                                        : approval.status === 'rejected'
                                        ? 'var(--theme-danger-400)'
                                        : 'var(--theme-warning-400)',
                                    color: '#fff',
                                  },
                                } as any)}
                              >
                                {approval.status ?? 'pending'}
                              </Pill>
                            </div>
                            {approval.timestamp && (
                              <div style={{ fontSize: '0.75rem', color: 'var(--theme-text-400)', marginBottom: '0.25rem' }}>
                                {new Date(approval.timestamp).toLocaleString()}
                              </div>
                            )}
                            {approval.comment && (
                              <div style={{ fontSize: '0.85rem', color: 'var(--theme-text-500)', whiteSpace: 'pre-wrap' }}>
                                {approval.comment}
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {selectedRequest.attachments && selectedRequest.attachments.length > 0 && (
                  <div>
                    <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.5rem' }}>
                      Attachments
                    </div>
                    <div style={{ display: 'grid', gap: '0.5rem' }}>
                      {selectedRequest.attachments.map((attachment, idx) => {
                        const file = typeof attachment.file === 'object' ? attachment.file : null
                        return (
                          <Link
                            key={idx}
                            href={file?.url ?? '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              padding: '0.5rem',
                              background: 'var(--theme-elevation-50)',
                              border: '1px solid var(--theme-border-color)',
                              borderRadius: 'var(--style-radius-s)',
                              textDecoration: 'none',
                              color: 'var(--theme-text-500)',
                              fontSize: '0.85rem',
                            }}
                          >
                            {attachment.label ?? file?.filename ?? 'Attachment'}
                          </Link>
                        )
                      })}
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--theme-border-color)' }}>
                  <Link
                    href={`/admin/collections/leave-requests/${selectedRequest.id}`}
                    style={{
                      flex: 1,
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
                    Edit Request
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Backdrop when drawer is open */}
        {selectedRequest && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0, 0, 0, 0.5)',
              zIndex: 999,
            }}
            onClick={() => setSelectedRequest(null)}
          />
        )}
      </div>
    </Gutter>
  )
}

export default LeaveRequestWorkflowView

