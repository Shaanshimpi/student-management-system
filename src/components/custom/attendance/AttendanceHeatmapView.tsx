'use client'

import Link from 'next/link'
import React, { useEffect, useMemo, useState, type CSSProperties } from 'react'

import { Banner, Gutter, Pill } from '@payloadcms/ui'

import type { AttendanceRecord, ClassGroup, StudentProfile } from '@/payload-types'
import { useAdminFetch, useAdminFilters } from '@/lib/admin'

type AttendanceResponse = {
  docs?: AttendanceRecord[]
}

type ClassGroupsResponse = {
  docs?: ClassGroup[]
}

type ClassSessionsResponse = {
  docs?: Array<{ id: number }>
}

type AttendanceByDate = {
  [date: string]: {
    present: number
    absent: number
    late: number
    excused: number
    total: number
    students: Array<{
      id: number
      name: string
      status: string
      flags?: Array<{ type: string; note?: string }>
    }>
  }
}

const AttendanceHeatmapView = () => {
  const defaultHeaders = useMemo(() => ({ accept: 'application/json' }), [])
  const fetchJSON = useAdminFetch({ baseUrl: '/api', defaultHeaders })
  const { state: filters } = useAdminFilters()

  const [viewMode, setViewMode] = useState<'heatmap' | 'grid'>('heatmap')
  const [selectedClassGroup, setSelectedClassGroup] = useState<number | null>(() => {
    // Check URL params for classGroup
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      const classGroupParam = params.get('classGroup')
      if (classGroupParam) {
        return Number(classGroupParam)
      }
    }
    return filters.classGroupId || null
  })
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [classGroups, setClassGroups] = useState<ClassGroup[]>([])
  const [attendanceData, setAttendanceData] = useState<AttendanceByDate>({})
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)

  // Load class groups
  useEffect(() => {
    let mounted = true
    const load = async () => {
      try {
        const response = await fetchJSON<ClassGroupsResponse>('/class-groups?limit=100&depth=0')
        if (!mounted) return
        setClassGroups(response.docs ?? [])
        if (response.docs && response.docs.length > 0) {
          // Check URL params first
          if (typeof window !== 'undefined') {
            const params = new URLSearchParams(window.location.search)
            const classGroupParam = params.get('classGroup')
            if (classGroupParam) {
              const classGroupId = Number(classGroupParam)
              if (response.docs.some((cg) => cg.id === classGroupId)) {
                setSelectedClassGroup(classGroupId)
                return
              }
            }
          }
          // Otherwise use filter or first group
          if (!selectedClassGroup) {
            setSelectedClassGroup(response.docs[0].id)
          }
        }
      } catch (err) {
        // Suppress AbortError - it's expected when component unmounts
        if (err && typeof err === 'object' && 'name' in err && err.name === 'AbortError') {
          return
        }
        console.error('Failed to load class groups:', err)
      }
    }
    void load()
    return () => {
      mounted = false
    }
  }, [fetchJSON])

  // Load attendance records
  useEffect(() => {
    if (!selectedClassGroup) return

    let mounted = true
    const load = async () => {
      setStatus('loading')
      setError(null)

      try {
        // Step 1: Fetch all class sessions for this class group
        const sessionsParams = new URLSearchParams()
        sessionsParams.set('limit', '1000')
        sessionsParams.set('depth', '0')
        sessionsParams.set('where[classGroup][equals]', String(selectedClassGroup))
        
        const sessionsResponse = await fetchJSON<ClassSessionsResponse>(`/class-sessions?${sessionsParams.toString()}`)
        if (!mounted) return

        const sessionIds = sessionsResponse.docs?.map((s) => s.id) ?? []
        
        if (sessionIds.length === 0) {
          // No sessions found for this class group
          setAttendanceData({})
          setStatus('success')
          return
        }

        // Step 2: Fetch attendance records for these class sessions
        const params = new URLSearchParams()
        params.set('limit', '1000')
        params.set('depth', '2')
        // Filter by class session IDs using 'or' operator
        if (sessionIds.length === 1) {
          params.set('where[classSession][equals]', String(sessionIds[0]))
        } else {
          // Use 'or' operator for multiple session IDs
          sessionIds.forEach((id, index) => {
            params.set(`where[or][${index}][classSession][equals]`, String(id))
          })
        }

        const response = await fetchJSON<AttendanceResponse>(`/attendance-records?${params.toString()}`)
        if (!mounted) return

        // Group attendance by date
        const grouped: AttendanceByDate = {}
        response.docs?.forEach((record) => {
          if (!record.date) return
          
          // Normalize date to YYYY-MM-DD format (local date, not UTC)
          let dateStr: string
          if (typeof record.date === 'string') {
            // If it's already in YYYY-MM-DD format, use it directly
            if (/^\d{4}-\d{2}-\d{2}$/.test(record.date)) {
              dateStr = record.date
            } else {
              // If it's an ISO string, parse it and use local date
              const date = new Date(record.date)
              const year = date.getFullYear()
              const month = String(date.getMonth() + 1).padStart(2, '0')
              const day = String(date.getDate()).padStart(2, '0')
              dateStr = `${year}-${month}-${day}`
            }
          } else {
            // For Date objects or other formats, convert to local date string
            const date = (record.date as any) instanceof Date ? (record.date as Date) : new Date(record.date as string | number)
            const year = date.getFullYear()
            const month = String(date.getMonth() + 1).padStart(2, '0')
            const day = String(date.getDate()).padStart(2, '0')
            dateStr = `${year}-${month}-${day}`
          }
          
          if (!grouped[dateStr]) {
            grouped[dateStr] = {
              present: 0,
              absent: 0,
              late: 0,
              excused: 0,
              total: 0,
              students: [],
            }
          }

          const student = typeof record.student === 'object' ? record.student : null
          const studentName = student?.displayName ?? student?.admissionNumber ?? 'Unknown'

          grouped[dateStr].students.push({
            id: student?.id ?? 0,
            name: studentName,
            status: record.status ?? 'present',
            flags: record.flags?.filter((f) => 
              f !== null && f !== undefined && typeof f === 'object' && typeof f.type === 'string' && f.type !== null
            ).map(f => ({ type: f.type!, note: f.note ?? undefined })) ?? undefined,
          })

          grouped[dateStr].total++
          if (record.status === 'present') grouped[dateStr].present++
          else if (record.status === 'absent') grouped[dateStr].absent++
          else if (record.status === 'late') grouped[dateStr].late++
          else if (record.status === 'excused') grouped[dateStr].excused++
        })

        setAttendanceData(grouped)
        setStatus('success')
      } catch (err) {
        if (!mounted) return
        // Suppress AbortError - it's expected when component unmounts or filters change
        if (err && typeof err === 'object' && 'name' in err && err.name === 'AbortError') {
          return
        }
        console.error('Failed to load attendance records:', err)
        setError(err instanceof Error ? err.message : 'Failed to load attendance')
        setStatus('error')
      }
    }
    void load()
    return () => {
      mounted = false
    }
  }, [fetchJSON, selectedClassGroup])

  // Generate calendar dates based on attendance data range
  const calendarDates = useMemo(() => {
    const dates: string[] = []
    const attendanceDates = Object.keys(attendanceData).sort()
    
    if (attendanceDates.length === 0) {
      // If no attendance data, show last 30 days
      const today = new Date()
      for (let i = 29; i >= 0; i--) {
        const date = new Date(today)
        date.setDate(date.getDate() - i)
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        dates.push(`${year}-${month}-${day}`)
      }
      return dates
    }
    
    // Find the earliest and latest dates in attendance data
    const earliestDate = new Date(attendanceDates[0])
    const latestDate = new Date(attendanceDates[attendanceDates.length - 1])
    
    // Add 7 days before earliest and 7 days after latest for context
    const startDate = new Date(earliestDate)
    startDate.setDate(startDate.getDate() - 7)
    
    const endDate = new Date(latestDate)
    endDate.setDate(endDate.getDate() + 7)
    
    // Generate all dates in the range
    const currentDate = new Date(startDate)
    while (currentDate <= endDate) {
      const year = currentDate.getFullYear()
      const month = String(currentDate.getMonth() + 1).padStart(2, '0')
      const day = String(currentDate.getDate()).padStart(2, '0')
      dates.push(`${year}-${month}-${day}`)
      currentDate.setDate(currentDate.getDate() + 1)
    }
    
    return dates
  }, [attendanceData])

  // Get color intensity for heatmap
  const getHeatmapColor = (dateData: AttendanceByDate[string] | undefined): string => {
    if (!dateData || dateData.total === 0) {
      return 'var(--theme-elevation-100)'
    }
    // Calculate attendance rate: (present + late) / total
    // Late counts as attendance, just late. Excused may or may not count depending on policy.
    // For now, we'll count present + late as attendance
    const attended = dateData.present + dateData.late
    const attendanceRate = attended / dateData.total
    if (attendanceRate >= 0.9) return 'var(--theme-success-500)'
    if (attendanceRate >= 0.7) return 'var(--theme-success-300)'
    if (attendanceRate >= 0.5) return 'var(--theme-warning-300)'
    return 'var(--theme-danger-500)'
  }

  const selectedDateData = selectedDate ? attendanceData[selectedDate] : null

  return (
    <Gutter>
      <div style={{ paddingBlock: '2rem', display: 'grid', gap: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', margin: 0 }}>Attendance Heatmap</h1>
            <p style={{ color: 'var(--theme-text-400)', fontSize: '0.95rem', marginTop: '0.5rem' }}>
              Visualize attendance patterns by class group. Click a date to see student details.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={() => setViewMode('heatmap')}
              style={{
                padding: '0.5rem 1rem',
                background: viewMode === 'heatmap' ? 'var(--theme-success-500)' : 'var(--theme-elevation-100)',
                color: viewMode === 'heatmap' ? '#fff' : 'var(--theme-text-500)',
                border: '1px solid var(--theme-border-color)',
                borderRadius: 'var(--style-radius-s)',
                cursor: 'pointer',
                fontWeight: viewMode === 'heatmap' ? 600 : 400,
              }}
            >
              Heatmap
            </button>
            <button
              onClick={() => setViewMode('grid')}
              style={{
                padding: '0.5rem 1rem',
                background: viewMode === 'grid' ? 'var(--theme-success-500)' : 'var(--theme-elevation-100)',
                color: viewMode === 'grid' ? '#fff' : 'var(--theme-text-500)',
                border: '1px solid var(--theme-border-color)',
                borderRadius: 'var(--style-radius-s)',
                cursor: 'pointer',
                fontWeight: viewMode === 'grid' ? 600 : 400,
              }}
            >
              Student Grid
            </button>
          </div>
        </div>

        {/* Class Group Selector */}
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>
            Class Group:
          </label>
          <select
            value={selectedClassGroup || ''}
            onChange={(e) => setSelectedClassGroup(e.target.value ? Number(e.target.value) : null)}
            style={{
              padding: '0.5rem 1rem',
              background: 'var(--theme-elevation-100)',
              border: '1px solid var(--theme-border-color)',
              borderRadius: 'var(--style-radius-s)',
              color: 'var(--theme-text-500)',
              fontSize: '0.9rem',
              minWidth: '200px',
            }}
          >
            <option value="">Select a class group</option>
            {classGroups.map((cg) => (
              <option key={cg.id} value={cg.id}>
                {cg.name ?? `Class Group ${cg.id}`}
              </option>
            ))}
          </select>
          <Link
            href="/admin/collections/attendance-records"
            style={{
              padding: '0.5rem 1rem',
              background: 'var(--theme-elevation-100)',
              border: '1px solid var(--theme-border-color)',
              borderRadius: 'var(--style-radius-s)',
              color: 'var(--theme-text-500)',
              textDecoration: 'none',
              fontSize: '0.9rem',
            }}
          >
            View All Records →
          </Link>
        </div>

        {status === 'loading' && <Banner type="default">Loading attendance data…</Banner>}
        {status === 'error' && error && <Banner type="error">{error}</Banner>}

        {status === 'success' && selectedClassGroup && (
          <>
            {viewMode === 'heatmap' ? (
              <div>
                <div style={{ marginBottom: '1rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <div
                      style={{
                        width: '16px',
                        height: '16px',
                        background: 'var(--theme-success-500)',
                        borderRadius: '2px',
                      }}
                    />
                    <span style={{ fontSize: '0.85rem', color: 'var(--theme-text-400)' }}>≥90%</span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <div
                      style={{
                        width: '16px',
                        height: '16px',
                        background: 'var(--theme-success-300)',
                        borderRadius: '2px',
                      }}
                    />
                    <span style={{ fontSize: '0.85rem', color: 'var(--theme-text-400)' }}>70-89%</span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <div
                      style={{
                        width: '16px',
                        height: '16px',
                        background: 'var(--theme-warning-300)',
                        borderRadius: '2px',
                      }}
                    />
                    <span style={{ fontSize: '0.85rem', color: 'var(--theme-text-400)' }}>50-69%</span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <div
                      style={{
                        width: '16px',
                        height: '16px',
                        background: 'var(--theme-danger-500)',
                        borderRadius: '2px',
                      }}
                    />
                    <span style={{ fontSize: '0.85rem', color: 'var(--theme-text-400)' }}>&lt;50%</span>
                  </div>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(7, 1fr)',
                    gap: '0.5rem',
                  }}
                >
                  {calendarDates.map((date) => {
                    const dateData = attendanceData[date]
                    const dateObj = new Date(date)
                    const dayOfWeek = dateObj.getDay()
                    const dayName = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][dayOfWeek]
                    const dayNum = dateObj.getDate()
                    const isSelected = selectedDate === date
                    const color = getHeatmapColor(dateData)

                    return (
                      <div
                        key={date}
                        onClick={() => setSelectedDate(date)}
                        style={{
                          background: isSelected ? 'var(--theme-elevation-200)' : color,
                          border: isSelected ? '2px solid var(--theme-success-500)' : '1px solid var(--theme-border-color)',
                          borderRadius: 'var(--style-radius-s)',
                          padding: '0.75rem',
                          cursor: 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '0.25rem',
                          minHeight: '80px',
                          transition: 'all 0.2s ease',
                        }}
                        onMouseEnter={(e) => {
                          if (!isSelected) {
                            e.currentTarget.style.transform = 'scale(1.05)'
                            e.currentTarget.style.boxShadow = 'var(--theme-elevation-300)'
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isSelected) {
                            e.currentTarget.style.transform = 'scale(1)'
                            e.currentTarget.style.boxShadow = 'none'
                          }
                        }}
                      >
                        <div style={{ fontSize: '0.7rem', color: 'var(--theme-text-400)', fontWeight: 600 }}>
                          {dayName}
                        </div>
                        <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>
                          {dayNum}
                        </div>
                        {dateData && (
                          <div style={{ fontSize: '0.7rem', color: 'var(--theme-text-400)', textAlign: 'center' }}>
                            {dateData.present}/{dateData.total}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>

                {selectedDateData && (
                  <div
                    style={{
                      marginTop: '2rem',
                      padding: '1.5rem',
                      background: 'var(--theme-elevation-100)',
                      border: '1px solid var(--theme-border-color)',
                      borderRadius: 'var(--style-radius-m)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <h3 style={{ fontSize: '1.25rem', margin: 0 }}>
                        {new Date(selectedDate!).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </h3>
                      <button
                        onClick={() => {
                          // Export absent list
                          const absentStudents = selectedDateData.students.filter((s) => s.status === 'absent')
                          const csv = [
                            ['Student Name', 'Status', 'Flags'].join(','),
                            ...absentStudents.map((s) => [
                              s.name,
                              s.status,
                              s.flags?.map((f) => f.type).join(';') || '',
                            ].join(',')),
                          ].join('\n')
                          const blob = new Blob([csv], { type: 'text/csv' })
                          const url = URL.createObjectURL(blob)
                          const a = document.createElement('a')
                          a.href = url
                          a.download = `absent-list-${selectedDate}.csv`
                          a.click()
                          URL.revokeObjectURL(url)
                        }}
                        style={{
                          padding: '0.5rem 1rem',
                          background: 'var(--theme-success-500)',
                          color: '#fff',
                          border: 'none',
                          borderRadius: 'var(--style-radius-s)',
                          cursor: 'pointer',
                          fontSize: '0.9rem',
                          fontWeight: 600,
                        }}
                      >
                        Export Absent List
                      </button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
                      {selectedDateData.students.map((student) => (
                        <div
                          key={student.id}
                          style={{
                            padding: '0.75rem',
                            background: 'var(--theme-elevation-50)',
                            border: '1px solid var(--theme-border-color)',
                            borderRadius: 'var(--style-radius-s)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.5rem',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Link
                              href={`/admin/views/students/${student.id}`}
                              style={{
                                fontWeight: 600,
                                color: 'var(--theme-text-500)',
                                textDecoration: 'none',
                              }}
                            >
                              {student.name}
                            </Link>
                            {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                            <Pill
                              size="small"
                              {...({
                                style: {
                                  background:
                                    student.status === 'present'
                                      ? 'var(--theme-success-400)'
                                      : student.status === 'absent'
                                      ? 'var(--theme-danger-400)'
                                      : student.status === 'late'
                                      ? 'var(--theme-warning-400)'
                                      : 'var(--theme-text-400)',
                                  color: '#fff',
                                },
                              } as any)}
                            >
                              {student.status}
                            </Pill>
                          </div>
                          {student.flags && student.flags.length > 0 && (
                            <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                              {student.flags.map((flag, idx) => (
                                <React.Fragment key={idx}>
                                  {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                                  <Pill
                                    size="small"
                                  {...({
                                    style: {
                                      background: 'var(--theme-warning-100)',
                                      border: '1px solid var(--theme-warning-400)',
                                      color: 'var(--theme-warning-700)',
                                      fontSize: '0.7rem',
                                    },
                                  } as any)}
                                >
                                    {flag.type}
                                  </Pill>
                                </React.Fragment>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
                  {Object.entries(attendanceData)
                    .sort(([a], [b]) => b.localeCompare(a))
                    .map(([date, data]) => (
                      <div
                        key={date}
                        style={{
                          padding: '1rem',
                          background: 'var(--theme-elevation-100)',
                          border: '1px solid var(--theme-border-color)',
                          borderRadius: 'var(--style-radius-m)',
                        }}
                      >
                        <div style={{ fontWeight: 600, marginBottom: '0.75rem' }}>
                          {new Date(date).toLocaleDateString('en-US', {
                            weekday: 'long',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                          {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                          <Pill
                            size="small"
                            {...({ style: { background: 'var(--theme-success-400)', color: '#fff' } } as any)}
                          >
                            Present: {data.present}
                          </Pill>
                          {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                          <Pill
                            size="small"
                            {...({ style: { background: 'var(--theme-danger-400)', color: '#fff' } } as any)}
                          >
                            Absent: {data.absent}
                          </Pill>
                          {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                          <Pill
                            size="small"
                            {...({ style: { background: 'var(--theme-warning-400)', color: '#fff' } } as any)}
                          >
                            Late: {data.late}
                          </Pill>
                          {data.excused > 0 && (
                            <>
                              {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                              <Pill
                              size="small"
                              {...({ style: { background: 'var(--theme-text-400)', color: '#fff' } } as any)}
                            >
                                Excused: {data.excused}
                              </Pill>
                            </>
                          )}
                        </div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--theme-text-400)' }}>
                          Total: {data.total} students
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </>
        )}

        {!selectedClassGroup && (
          <Banner type="default">Please select a class group to view attendance data.</Banner>
        )}
      </div>
    </Gutter>
  )
}

export default AttendanceHeatmapView

