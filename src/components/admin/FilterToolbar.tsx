'use client'

import { useEffect, useMemo, useState } from 'react'

import { Pill } from '@payloadcms/ui'

import type { Batch, Branch, ClassGroup, Institute, StudentProfile, Track } from '@/payload-types'
import { useAdminFetch, useAdminFilters } from '@/lib/admin'

type FilterOption = {
  id: number
  name: string
}

type FilterDropdownProps = {
  label: string
  options: FilterOption[]
  value: number | null | undefined
  onChange: (id: number | null) => void
  active: boolean
}

const FilterDropdown = ({ label, options, value, onChange, active }: FilterDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      {/* @ts-ignore - Pill style prop not in types but works at runtime */}
      <Pill
        size="small"
        onClick={() => setIsOpen(!isOpen)}
        {...({
          style: {
            cursor: 'pointer',
            background: active ? 'var(--theme-success-100)' : 'var(--theme-elevation-100)',
            border: active ? '1px solid var(--theme-success-400)' : '1px solid var(--theme-border-color)',
          },
        } as any)}
      >
        {label}: {value ? options.find((o) => o.id === value)?.name ?? value : '—'} {isOpen ? '▲' : '▼'}
      </Pill>
      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            marginTop: '0.25rem',
            background: 'var(--theme-elevation-100)',
            border: '1px solid var(--theme-border-color)',
            borderRadius: 'var(--style-radius-s)',
            boxShadow: 'var(--theme-elevation-300)',
            zIndex: 1000,
            minWidth: '200px',
            maxHeight: '300px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
          }}
          onMouseLeave={() => setIsOpen(false)}
        >
          <div
            style={{
              padding: '0.5rem',
              fontSize: '0.75rem',
              fontWeight: 600,
              color: 'var(--theme-text-400)',
              borderBottom: '1px solid var(--theme-border-color)',
              cursor: 'pointer',
            }}
            onClick={() => {
              onChange(null)
              setIsOpen(false)
            }}
          >
            Clear
          </div>
          {options.length === 0 ? (
            <div
              style={{
                padding: '0.75rem',
                fontSize: '0.85rem',
                color: 'var(--theme-text-400)',
                fontStyle: 'italic',
                textAlign: 'center',
              }}
            >
              No options available
            </div>
          ) : (
            options.map((option) => (
              <div
                key={option.id}
                style={{
                  padding: '0.5rem',
                  fontSize: '0.85rem',
                  color: 'var(--theme-text-500)',
                  cursor: 'pointer',
                  background: value === option.id ? 'var(--theme-elevation-200)' : 'transparent',
                }}
                onClick={() => {
                  onChange(option.id)
                  setIsOpen(false)
                }}
                onMouseEnter={(e) => {
                  if (value !== option.id) {
                    e.currentTarget.style.background = 'var(--theme-elevation-150)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (value !== option.id) {
                    e.currentTarget.style.background = 'transparent'
                  }
                }}
              >
                {option.name}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}

const FilterToolbar = () => {
  const defaultHeaders = useMemo(() => ({ accept: 'application/json' }), [])
  const fetchJSON = useAdminFetch({ baseUrl: '/api', defaultHeaders })
  const { state, setFilters } = useAdminFilters()

  const [institutes, setInstitutes] = useState<FilterOption[]>([])
  const [branches, setBranches] = useState<FilterOption[]>([])
  const [batches, setBatches] = useState<FilterOption[]>([])
  const [classGroups, setClassGroups] = useState<FilterOption[]>([])
  const [tracks, setTracks] = useState<FilterOption[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true
    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        // Try to load from collections directly
        const [institutesRes, branchesRes, batchesRes, classGroupsRes, tracksRes, studentsRes] = await Promise.all([
          fetchJSON<{ docs?: Institute[] }>('/institutes?limit=100&depth=0').catch((err) => {
            // Suppress AbortError - it's expected when component unmounts or filters change
            if (err instanceof Error && err.name === 'AbortError') {
              return { docs: [] }
            }
            console.error('Failed to load institutes:', err)
            return { docs: [] }
          }),
          fetchJSON<{ docs?: Branch[] }>('/branches?limit=100&depth=0').catch((err) => {
            if (err instanceof Error && err.name === 'AbortError') {
              return { docs: [] }
            }
            console.error('Failed to load branches:', err)
            return { docs: [] }
          }),
          fetchJSON<{ docs?: Batch[] }>('/batches?limit=100&depth=0').catch((err) => {
            if (err instanceof Error && err.name === 'AbortError') {
              return { docs: [] }
            }
            console.error('Failed to load batches:', err)
            return { docs: [] }
          }),
          fetchJSON<{ docs?: ClassGroup[] }>('/class-groups?limit=100&depth=0').catch((err) => {
            if (err instanceof Error && err.name === 'AbortError') {
              return { docs: [] }
            }
            console.error('Failed to load class groups:', err)
            return { docs: [] }
          }),
          fetchJSON<{ docs?: Track[] }>('/tracks?limit=100&depth=0').catch((err) => {
            if (err instanceof Error && err.name === 'AbortError') {
              return { docs: [] }
            }
            console.error('Failed to load tracks:', err)
            return { docs: [] }
          }),
          // Also load students to extract unique values as fallback
          fetchJSON<{ docs?: Array<{ institute?: Institute | number; branch?: Branch | number; batch?: Batch | number; classGroup?: ClassGroup | number }> }>('/student-profiles?limit=1000&depth=1').catch((err) => {
            if (err instanceof Error && err.name === 'AbortError') {
              return { docs: [] }
            }
            console.error('Failed to load students for filter extraction:', err)
            return { docs: [] }
          }),
        ])

        if (!mounted) return

        // Extract unique values from students if collections are empty
        const students = studentsRes?.docs ?? []
        
        // Helper to extract unique items from students
        const extractUnique = <T extends { id: number; name?: string | null }>(
          collectionDocs: T[],
          studentField: 'institute' | 'branch' | 'batch',
          fallbackName: string,
        ): FilterOption[] => {
          if (collectionDocs.length > 0) {
            return collectionDocs.map((item) => ({
              id: item.id,
              name: item.name ?? `${fallbackName} ${item.id}`,
            }))
          }
          
          // Fallback: extract from students
          const uniqueMap = new Map<number, string>()
          students.forEach((student: any) => {
            const field = student[studentField]
            if (field) {
              if (typeof field === 'object' && field.id && field.name) {
                uniqueMap.set(field.id, field.name)
              } else if (typeof field === 'number') {
                // If it's just an ID, we can't get the name without another query
                // But we'll try to find it in the collection response
                const found = collectionDocs.find((item) => item.id === field)
                if (found) {
                  uniqueMap.set(found.id, found.name ?? `${fallbackName} ${found.id}`)
                }
              }
            }
          })
          
          return Array.from(uniqueMap.entries()).map(([id, name]) => ({ id, name }))
        }
        
        // For class groups, we need to extract from enrollments if available
        const extractClassGroups = (collectionDocs: ClassGroup[]): FilterOption[] => {
          if (collectionDocs.length > 0) {
            return collectionDocs.map((item) => ({
              id: item.id,
              name: item.name ?? `Class Group ${item.id}`,
            }))
          }
          
          // Try to extract from students' enrollments if available
          const uniqueMap = new Map<number, string>()
          students.forEach((student: any) => {
            if (student.enrollments && Array.isArray(student.enrollments)) {
              student.enrollments.forEach((enrollment: any) => {
                const classGroup = enrollment?.classGroup
                if (classGroup) {
                  if (typeof classGroup === 'object' && classGroup.id && classGroup.name) {
                    uniqueMap.set(classGroup.id, classGroup.name)
                  }
                }
              })
            }
          })
          
          return Array.from(uniqueMap.entries()).map(([id, name]) => ({ id, name }))
        }

        const institutesList = extractUnique(institutesRes?.docs ?? [], 'institute', 'Institute')
        const branchesList = extractUnique(branchesRes?.docs ?? [], 'branch', 'Branch')
        const batchesList = extractUnique(batchesRes?.docs ?? [], 'batch', 'Batch')
        const classGroupsList = extractClassGroups(classGroupsRes?.docs ?? [])
        const tracksList = (tracksRes?.docs ?? []).map((item) => ({
          id: item.id,
          name: item.name ?? `Track ${item.id}`,
        }))

        setInstitutes(institutesList)
        setBranches(branchesList)
        setBatches(batchesList)
        setClassGroups(classGroupsList)
        setTracks(tracksList)

        console.log('Filter options loaded:', {
          institutes: institutesList.length,
          branches: branchesList.length,
          batches: batchesList.length,
          classGroups: classGroupsList.length,
          tracks: tracksList.length,
          studentsLoaded: students.length,
        })
      } catch (err) {
        // Suppress AbortError - it's expected when component unmounts
        if (err instanceof Error && err.name === 'AbortError') {
          return
        }
        console.error('Failed to load filter options', err)
        setError(err instanceof Error ? err.message : 'Failed to load filters')
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }
    void load()
    return () => {
      mounted = false
    }
  }, [fetchJSON])

  return (
    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
      <FilterDropdown
        label="Institute"
        options={institutes}
        value={state.instituteId}
        onChange={(id) => setFilters({ instituteId: id })}
        active={!!state.instituteId}
      />
      <FilterDropdown
        label="Branch"
        options={branches}
        value={state.branchId}
        onChange={(id) => setFilters({ branchId: id })}
        active={!!state.branchId}
      />
      <FilterDropdown
        label="Batch"
        options={batches}
        value={state.batchId}
        onChange={(id) => setFilters({ batchId: id })}
        active={!!state.batchId}
      />
      <FilterDropdown
        label="Class Group"
        options={classGroups}
        value={state.classGroupId}
        onChange={(id) => setFilters({ classGroupId: id })}
        active={!!state.classGroupId}
      />
      {(state.instituteId || state.branchId || state.batchId || state.classGroupId || state.trackId) && (
        <>
          {/* @ts-ignore - Pill style prop not in types but works at runtime */}
          <Pill
            size="small"
            onClick={() => setFilters({ instituteId: null, branchId: null, batchId: null, classGroupId: null, trackId: null })}
            {...({
              style: {
                cursor: 'pointer',
                background: 'var(--theme-danger-100)',
                border: '1px solid var(--theme-danger-400)',
                color: 'var(--theme-danger-600)',
              },
            } as any)}
          >
            Clear All
          </Pill>
        </>
      )}
    </div>
  )
}

export default FilterToolbar

