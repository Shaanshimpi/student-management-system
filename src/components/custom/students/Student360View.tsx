'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'

import { Banner, Gutter, Pill } from '@payloadcms/ui'

import type {
  AttendanceRecord,
  Enrollment,
  FeeInvoice,
  StudentProfile,
} from '@/payload-types'
import {
  calculateAttendanceStreak,
  calculateAttendanceSummary,
  createAdminFetcher,
  groupInvoicesByAging,
  useAdminFetch,
} from '@/lib/admin'

type Student360ViewProps = {
  studentId: number
}

type StudentResponse =
  | (StudentProfile & {
      enrollments?: { docs?: Enrollment[] } | Enrollment[]
      attendanceRecords?: { docs?: AttendanceRecord[] } | AttendanceRecord[]
    })
  | {
      doc?: StudentProfile & {
        enrollments?: { docs?: Enrollment[] } | Enrollment[]
        attendanceRecords?: { docs?: AttendanceRecord[] } | AttendanceRecord[]
      }
    }

type InvoiceResponse =
  | { docs?: FeeInvoice[] }
  | { data?: FeeInvoice[] }

const extractStudent = (payload: StudentResponse): StudentProfile & {
  enrollments?: { docs?: Enrollment[] } | Enrollment[]
  attendanceRecords?: { docs?: AttendanceRecord[] } | AttendanceRecord[]
} => {
  if (payload && typeof payload === 'object' && 'doc' in payload && payload.doc) {
    return payload.doc
  }
  return payload as StudentProfile & {
    enrollments?: { docs?: Enrollment[] } | Enrollment[]
    attendanceRecords?: { docs?: AttendanceRecord[] } | AttendanceRecord[]
  }
}

const extractInvoices = (payload: InvoiceResponse): FeeInvoice[] => {
  if (payload && typeof payload === 'object' && 'docs' in payload) {
    return payload.docs ?? []
  }
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return payload.data ?? []
  }
  return []
}

const toEnrollmentArray = (input: unknown): Enrollment[] => {
  if (!input) return []
  if (Array.isArray(input)) return input as Enrollment[]
  if (typeof input === 'object' && 'docs' in (input as any)) {
    return ((input as any).docs ?? []) as Enrollment[]
  }
  return []
}

const toAttendanceArray = (input: unknown): Pick<AttendanceRecord, 'status' | 'date'>[] => {
  if (!input) return []
  const records =
    Array.isArray(input) && input.length
      ? input
      : typeof input === 'object' && input !== null && 'docs' in input
      ? ((input as any).docs ?? [])
      : []
  return (records as AttendanceRecord[]).map((record) => ({
    status: record.status,
    date: record.date,
  }))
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

const sectionTitleStyle: CSSProperties = {
  fontSize: '1.1rem',
  fontWeight: 600,
  color: 'var(--theme-text-500)',
}

const subtleTextStyle: CSSProperties = {
  color: 'var(--theme-text-400)',
  fontSize: '0.88rem',
}

const statLabelStyle: CSSProperties = {
  fontSize: '0.75rem',
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  color: 'var(--theme-text-300)',
}

const statValueStyle: CSSProperties = {
  fontSize: '1.35rem',
  fontWeight: 600,
  color: 'var(--theme-text-500)',
}

const statusPillColor: Record<string, string> = {
  enrolled: 'var(--theme-success-500)',
  graduated: 'var(--theme-success-400)',
  'on-hold': 'var(--theme-warning-400)',
  dropped: 'var(--theme-danger-500)',
  prospect: 'var(--theme-text-400)',
}

const AttendanceSummary = ({ records }: { records: Pick<AttendanceRecord, 'status' | 'date'>[] }) => {
  const summary = useMemo(() => calculateAttendanceSummary(records), [records])
  const streak = useMemo(() => calculateAttendanceStreak(records), [records])

  return (
    <div style={cardStyle}>
      <div style={sectionTitleStyle}>Attendance Snapshot</div>
      <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
        <div>
          <div style={statLabelStyle}>Attendance Rate</div>
          <div style={statValueStyle}>{Math.round(summary.attendanceRate * 100)}%</div>
        </div>
        <div>
          <div style={statLabelStyle}>On-Time Streak</div>
          <div style={statValueStyle}>{streak}</div>
        </div>
        <div>
          <div style={statLabelStyle}>Sessions</div>
          <div style={statValueStyle}>{summary.totalSessions}</div>
        </div>
      </div>
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        {Object.entries(summary.totals).map(([status, count]) => (
          <Pill key={status} size="small">
            {status}: {count}
          </Pill>
        ))}
      </div>
    </div>
  )
}

const FinanceSummary = ({ invoices }: { invoices: FeeInvoice[] }) => {
  const buckets = useMemo(() => groupInvoicesByAging(invoices), [invoices])
  const outstanding = useMemo(
    () => invoices.reduce((acc, invoice) => acc + (invoice.balance ?? 0), 0),
    [invoices],
  )
  const labels: Record<keyof typeof buckets, string> = {
    current: 'Current',
    '1-30': '1-30 days',
    '31-60': '31-60 days',
    '61-90': '61-90 days',
    '90+': '90+ days',
  }

  return (
    <div style={cardStyle}>
      <div style={sectionTitleStyle}>Finance Overview</div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem' }}>
        <div style={statValueStyle}>₹{outstanding.toLocaleString()}</div>
        <span style={subtleTextStyle}>Outstanding across {invoices.length} invoices</span>
      </div>
      <div style={{ display: 'grid', gap: '0.75rem', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))' }}>
        {(['current', '1-30', '31-60', '61-90', '90+'] as const).map((bucketKey) => (
          <div
            key={bucketKey}
            style={{
              background: 'var(--theme-elevation-50)',
              borderRadius: 'var(--style-radius-s)',
              padding: '0.75rem',
            }}
          >
            <div style={statLabelStyle}>{labels[bucketKey]}</div>
            <div style={{ ...statValueStyle, fontSize: '1.1rem' }}>
              ₹{buckets[bucketKey].balance.toLocaleString()}
            </div>
            <div style={subtleTextStyle}>{buckets[bucketKey].count} invoices</div>
          </div>
        ))}
      </div>
    </div>
  )
}

const CohortSummary = ({ enrollments }: { enrollments: Enrollment[] }) => (
  <div style={cardStyle}>
    <div style={sectionTitleStyle}>Cohort Assignments</div>
    {enrollments.length === 0 ? (
      <span style={subtleTextStyle}>No active enrollments for this student.</span>
    ) : (
      <div style={{ display: 'grid', gap: '0.75rem' }}>
        {enrollments.map((enrollment) => (
          <div
            key={enrollment.id}
            style={{
              border: '1px solid var(--theme-border-color)',
              borderRadius: 'var(--style-radius-s)',
              padding: '0.75rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.25rem',
            }}
          >
            <div style={{ fontWeight: 600, color: 'var(--theme-text-500)' }}>
              {typeof enrollment.classGroup === 'object'
                ? enrollment.classGroup?.name
                : enrollment.classGroup ?? 'Class group'}
            </div>
            <span style={subtleTextStyle}>
              Track:{' '}
              {typeof enrollment.track === 'object'
                ? enrollment.track?.name
                : enrollment.track ?? '—'}
            </span>
            <span style={subtleTextStyle}>
              Joined {enrollment.joinedOn ? new Date(enrollment.joinedOn).toLocaleDateString() : '—'}
            </span>
          </div>
        ))}
      </div>
    )}
  </div>
)

const AttendanceHistory = ({ records, studentId }: { records: AttendanceRecord[]; studentId: number }) => {
  const statusColors: Record<string, string> = {
    present: 'var(--theme-success-500)',
    absent: 'var(--theme-danger-500)',
    late: 'var(--theme-warning-500)',
    excused: 'var(--theme-text-400)',
  }

  const sortedRecords = useMemo(() => {
    return [...records].sort((a, b) => {
      const dateA = a.date ? new Date(a.date).getTime() : 0
      const dateB = b.date ? new Date(b.date).getTime() : 0
      return dateB - dateA // Most recent first
    })
  }, [records])

  if (records.length === 0) {
    return (
      <div style={cardStyle}>
        <div style={sectionTitleStyle}>Attendance History</div>
        <span style={subtleTextStyle}>No attendance records found for this student.</span>
      </div>
    )
  }

  return (
    <div style={cardStyle}>
      <div style={sectionTitleStyle}>Attendance History</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <span style={subtleTextStyle}>Showing {records.length} attendance record{records.length !== 1 ? 's' : ''}</span>
        <Link
          href={`/admin/collections/attendance-records?where[student][equals]=${studentId}`}
          style={{
            fontSize: '0.85rem',
            color: 'var(--theme-text-400)',
            textDecoration: 'none',
          }}
        >
          View All →
        </Link>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--theme-border-color)' }}>
              <th style={{ textAlign: 'left', padding: '0.75rem', fontSize: '0.85rem', fontWeight: 600, color: 'var(--theme-text-400)' }}>Date</th>
              <th style={{ textAlign: 'left', padding: '0.75rem', fontSize: '0.85rem', fontWeight: 600, color: 'var(--theme-text-400)' }}>Session</th>
              <th style={{ textAlign: 'left', padding: '0.75rem', fontSize: '0.85rem', fontWeight: 600, color: 'var(--theme-text-400)' }}>Status</th>
              <th style={{ textAlign: 'left', padding: '0.75rem', fontSize: '0.85rem', fontWeight: 600, color: 'var(--theme-text-400)' }}>Remarks</th>
            </tr>
          </thead>
          <tbody>
            {sortedRecords.map((record) => {
              const sessionName = typeof record.classSession === 'object' 
                ? record.classSession?.title || 'Session'
                : 'Session'
              const dateStr = record.date 
                ? new Date(record.date).toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'short', 
                    day: 'numeric' 
                  })
                : '—'

              return (
                <tr 
                  key={record.id}
                  style={{ 
                    borderBottom: '1px solid var(--theme-border-color)',
                    transition: 'background 0.2s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'var(--theme-elevation-50)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent'
                  }}
                >
                  <td style={{ padding: '0.75rem', color: 'var(--theme-text-500)' }}>{dateStr}</td>
                  <td style={{ padding: '0.75rem', color: 'var(--theme-text-500)' }}>{sessionName}</td>
                  <td style={{ padding: '0.75rem' }}>
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '0.25rem 0.5rem',
                        borderRadius: 'var(--style-radius-s)',
                        background: statusColors[record.status] || 'var(--theme-text-400)',
                        color: '#fff',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        textTransform: 'capitalize',
                      }}
                    >
                      {record.status}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem', color: 'var(--theme-text-400)', fontSize: '0.9rem' }}>
                    {record.remarks || '—'}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

const Student360View = ({ studentId }: Student360ViewProps) => {
  const defaultHeaders = useMemo(() => ({ accept: 'application/json' }), [])
  const fetchJson = useAdminFetch({ baseUrl: '/api', defaultHeaders })
  const fetchJsonRef = useRef(fetchJson)

  // Keep ref updated with latest fetchJson
  useEffect(() => {
    fetchJsonRef.current = fetchJson
  }, [fetchJson])

  const [student, setStudent] = useState<StudentProfile | null>(null)
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [attendanceRecords, setAttendanceRecords] = useState<
    Pick<AttendanceRecord, 'status' | 'date'>[]
  >([])
  const [fullAttendanceRecords, setFullAttendanceRecords] = useState<AttendanceRecord[]>([])
  const [invoices, setInvoices] = useState<FeeInvoice[]>([])
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)
  const loadingRef = useRef(false)

  useEffect(() => {
    // Prevent multiple simultaneous loads
    if (loadingRef.current) {
      console.log(`[Student360] Load already in progress, skipping`)
      return
    }
    
    let mounted = true
    let requestId = 0
    const abortController = new AbortController()
    
    const load = async () => {
      loadingRef.current = true
      const currentRequestId = ++requestId
      setStatus('loading')
      setError(null)
      
      try {
        console.log(`[Student360] Loading data for student ID: ${studentId} (request ${currentRequestId})`)
        
        // Create a direct fetcher with shared abort signal to avoid cross-aborting in Promise.all
        const directFetcher = createAdminFetcher({ 
          baseUrl: '/api', 
          defaultHeaders: { accept: 'application/json' } 
        })
        
        // Make requests in parallel with shared abort signal
        const [studentPayload, invoicePayload, attendancePayload] = await Promise.all([
          directFetcher<StudentResponse>(`/student-profiles/${studentId}?depth=2`, {
            signal: abortController.signal,
            parseJson: true,
          }),
          directFetcher<InvoiceResponse>(
            `/fee-invoices?where[student][equals]=${studentId}&limit=50&depth=0`,
            {
              signal: abortController.signal,
              parseJson: true,
            },
          ),
          directFetcher<{ docs?: AttendanceRecord[] }>(
            `/attendance-records?where[student][equals]=${studentId}&limit=100&depth=2&sort=-date`,
            {
              signal: abortController.signal,
              parseJson: true,
            },
          ),
        ])

        // Check if this request is still valid after both complete
        if (!mounted || requestId !== currentRequestId) {
          console.log(`[Student360] Request ${currentRequestId} superseded or component unmounted`)
          return
        }

        console.log(`[Student360] Data loaded successfully for request ${currentRequestId}`, { 
          student: !!studentPayload, 
          hasInvoices: !!invoicePayload 
        })

        const studentDoc = extractStudent(studentPayload)
        
        if (!studentDoc || !studentDoc.id) {
          throw new Error('Invalid student data received from server')
        }
        
        // Final check before setting state
        if (!mounted || requestId !== currentRequestId) {
          console.log(`[Student360] Request ${currentRequestId} superseded before state update`)
          return
        }
        
        setStudent(studentDoc)
        setEnrollments(toEnrollmentArray(studentDoc.enrollments))
        setAttendanceRecords(toAttendanceArray(studentDoc.attendanceRecords))
        setFullAttendanceRecords(attendancePayload.docs ?? [])
        setInvoices(extractInvoices(invoicePayload))
        setStatus('success')
        loadingRef.current = false
      } catch (err) {
        // Check if this error is for the current request
        if (!mounted || requestId !== currentRequestId) {
          console.log(`[Student360] Request ${currentRequestId} superseded, ignoring error`)
          return
        }
        
        // Suppress AbortError - it's expected when component unmounts or new request starts
        if (err instanceof Error && err.name === 'AbortError') {
          console.log(`[Student360] Request ${currentRequestId} aborted (expected)`)
          // Don't update state if request was aborted - a new request will start
          return
        }
        
        console.error(`[Student360] Failed to load student 360 data (request ${currentRequestId}):`, err)
        setError(err instanceof Error ? err.message : 'Unable to load student information')
        setStatus('error')
        loadingRef.current = false
      }
    }
    
    void load()
    
    return () => {
      mounted = false
      loadingRef.current = false
      requestId++ // Invalidate any in-flight requests
      abortController.abort() // Abort any in-flight requests
    }
  }, [studentId]) // Removed fetchJson from dependencies to prevent unnecessary re-runs

  const defaultViewHref = `/admin/collections/student-profiles/${studentId}`

  return (
    <Gutter className="student-360-view">
      <div style={{ paddingBlock: '2rem', display: 'grid', gap: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1.5rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', margin: 0 }}>Student 360</h1>
            <p style={subtleTextStyle}>
              Unified profile and performance overview. Context filters from the toolbar (institute, branch, batch, class group, date range) automatically apply.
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

        {status === 'loading' && <Banner type="default">Loading student insights…</Banner>}
        {status === 'error' && error && <Banner type="error">{error}</Banner>}

        {student && (
          <>
            <div style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>
                  {student.displayName ?? student.admissionNumber ?? 'Student Profile'}
                </div>
                <div style={subtleTextStyle}>
                  Admission #{student.admissionNumber ?? '—'} · Enrolled{' '}
                  {student.enrollmentDate
                    ? new Date(student.enrollmentDate).toLocaleDateString()
                    : '—'}
                </div>
              </div>
              <div
                style={{
                  padding: '0.25rem 0.75rem',
                  borderRadius: 'var(--style-radius-s)',
                  background: statusPillColor[student.status ?? ''] ?? 'var(--theme-text-400)',
                  color: '#fff',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                }}
              >
                {student.status ?? 'unknown'}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
              <div>
                <div style={statLabelStyle}>Institute</div>
                <div style={subtleTextStyle}>
                  {typeof student.institute === 'object'
                    ? student.institute?.name
                    : student.institute ?? '—'}
                </div>
              </div>
              <div>
                <div style={statLabelStyle}>Branch</div>
                <div style={subtleTextStyle}>
                  {typeof student.branch === 'object'
                    ? student.branch?.name
                    : student.branch ?? '—'}
                </div>
              </div>
              <div>
                <div style={statLabelStyle}>Batch</div>
                <div style={subtleTextStyle}>
                  {typeof student.batch === 'object'
                    ? student.batch?.name
                    : student.batch ?? '—'}
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gap: '1.5rem', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
            <AttendanceSummary records={attendanceRecords} />
            <FinanceSummary invoices={invoices} />
          </div>

          <AttendanceHistory records={fullAttendanceRecords} studentId={studentId} />

          <CohortSummary enrollments={enrollments} />
        </>
      )}

      {status === 'success' && !student && (
        <Banner type="info">Student record not found.</Banner>
      )}
      </div>
    </Gutter>
  )
}

export default Student360View
