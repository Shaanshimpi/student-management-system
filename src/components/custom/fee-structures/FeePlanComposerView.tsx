'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'

import { Banner, Gutter, Pill } from '@payloadcms/ui'

import type { FeeStructure } from '@/payload-types'
import FilterToolbar from '@/components/admin/FilterToolbar'
import { useAdminFetch, useAdminFilters } from '@/lib/admin'

type FeeStructuresResponse = {
  docs?: FeeStructure[]
}

const formatCurrency = (amount: number, currency: string = 'INR'): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
  }).format(amount)
}

const FeePlanComposerView = () => {
  const defaultHeaders = useMemo(() => ({ accept: 'application/json' }), [])
  const fetchJSON = useAdminFetch({ baseUrl: '/api', defaultHeaders })
  const { state: filters } = useAdminFilters()

  const [feeStructures, setFeeStructures] = useState<FeeStructure[]>([])
  const [selectedStructure, setSelectedStructure] = useState<FeeStructure | null>(null)
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)
  const previousDataRef = useRef<FeeStructure[]>([])

  // Load fee structures
  useEffect(() => {
    let mounted = true
    
    const load = async () => {
      setStatus('loading')
      setError(null)

      const params = new URLSearchParams()
      params.set('limit', '100')
      params.set('depth', '2')
      // Only add filters if they are explicitly set (not null/undefined/0)
      // This ensures we show ALL fee structures by default
      if (filters.instituteId != null && filters.instituteId !== 0) {
        params.set('where[institute][equals]', String(filters.instituteId))
      }
      if (filters.batchId != null && filters.batchId !== 0) {
        params.set('where[batch][equals]', String(filters.batchId))
      }

      try {
        const response = await fetchJSON<FeeStructuresResponse>(`/fee-structures?${params.toString()}`)
        if (!mounted) return
        const data = response.docs ?? []
        setFeeStructures(data)
        previousDataRef.current = data
        setStatus('success')
      } catch (err) {
        if (!mounted) return
        // Suppress AbortError - it's expected when filters change or component unmounts
        if (err instanceof Error && err.name === 'AbortError') {
          // If we have previous data, keep showing it
          if (previousDataRef.current.length > 0) {
            setFeeStructures(previousDataRef.current)
            setStatus('success')
          } else {
            // No previous data, show empty state so UI is usable
            setFeeStructures([])
            setStatus('success')
          }
          return
        }
        console.error(err)
        setError(err instanceof Error ? err.message : 'Failed to load fee structures')
        setStatus('error')
        // Even on error, show previous data or empty state so UI is usable
        if (previousDataRef.current.length > 0) {
          setFeeStructures(previousDataRef.current)
          setStatus('success')
        } else {
          setFeeStructures([])
        }
      }
    }
    
    void load()
    
    return () => {
      mounted = false
    }
  }, [fetchJSON, filters.instituteId, filters.batchId])

  // Calculate totals for a fee structure
  const calculateTotals = (structure: FeeStructure) => {
    const components = structure.components || []
    const subtotal = components.reduce((sum, comp) => sum + (comp.amount || 0), 0)
    const taxAmount = structure.taxRate ? (subtotal * structure.taxRate) / 100 : 0
    const total = subtotal + taxAmount
    return { subtotal, taxAmount, total }
  }

  return (
    <Gutter>
      <div style={{ paddingBlock: '2rem', display: 'grid', gap: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', margin: 0 }}>Fee Plan Composer</h1>
            <p style={{ color: 'var(--theme-text-400)', fontSize: '0.95rem', marginTop: '0.5rem' }}>
              Browse and preview fee structures with real-time calculations. Click a plan to see detailed breakdown.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link
              href="/admin/collections/fee-structures/create"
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
              Create New Plan
            </Link>
            <Link
              href="/admin/collections/fee-structures"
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

        {status === 'loading' && <Banner type="default">Loading fee structures…</Banner>}
        {status === 'error' && error && <Banner type="error">{error}</Banner>}

        {status === 'success' && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: selectedStructure ? '1fr 400px' : '1fr',
              gap: '2rem',
              alignItems: 'flex-start',
            }}
          >
            {/* Main Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                gap: '1.25rem',
              }}
            >
              {feeStructures.map((structure) => {
                const { total } = calculateTotals(structure)
                const components = structure.components || []

                return (
                  <div
                    key={structure.id}
                    style={{
                      background: 'var(--theme-elevation-100)',
                      border: '1px solid var(--theme-border-color)',
                      borderRadius: 'var(--style-radius-m)',
                      padding: '1.25rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.75rem',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      borderColor: selectedStructure?.id === structure.id ? 'var(--theme-success-500)' : 'var(--theme-border-color)',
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
                    onClick={() => setSelectedStructure(structure)}
                  >
                    <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>{structure.name}</div>
                    {structure.code && <div style={{ fontSize: '0.85rem', color: 'var(--theme-text-400)' }}>Code: {structure.code}</div>}
                    <div style={{ fontSize: '0.85rem', color: 'var(--theme-text-400)' }}>
                      {typeof structure.institute === 'object' ? structure.institute?.name : 'Institute'}
                      {structure.batch && typeof structure.batch === 'object' && ` • ${structure.batch.name}`}
                      {structure.track && typeof structure.track === 'object' && ` • ${structure.track.name}`}
                    </div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--theme-text-500)', marginTop: '0.5rem' }}>
                      {formatCurrency(total, structure.currency || 'INR')}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--theme-text-400)' }}>
                      {components.length} component{components.length !== 1 ? 's' : ''}
                    </div>
                    <Link
                      href={`/admin/collections/fee-structures/${structure.id}`}
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        padding: '0.5rem',
                        background: 'var(--theme-elevation-50)',
                        border: '1px solid var(--theme-border-color)',
                        borderRadius: 'var(--style-radius-s)',
                        color: 'var(--theme-text-500)',
                        textDecoration: 'none',
                        fontSize: '0.85rem',
                        fontWeight: 500,
                        textAlign: 'center',
                        marginTop: '0.5rem',
                      }}
                    >
                      Edit in Standard View
                    </Link>
                  </div>
                )
              })}
              {feeStructures.length === 0 && (
                <div
                  style={{
                    gridColumn: '1 / -1',
                    padding: '3rem',
                    textAlign: 'center',
                    color: 'var(--theme-text-400)',
                    fontStyle: 'italic',
                  }}
                >
                  No fee structures found. Click "Create New Plan" to get started.
                </div>
              )}
            </div>

            {/* Preview Panel */}
            {selectedStructure && (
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
                    onClick={() => setSelectedStructure(null)}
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

                <div
                  style={{
                    background: 'var(--theme-elevation-50)',
                    borderRadius: 'var(--style-radius-s)',
                    padding: '1rem',
                    display: 'grid',
                    gap: '0.75rem',
                  }}
                >
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>
                    {selectedStructure.name}
                  </div>
                  {selectedStructure.code && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--theme-text-400)' }}>Code: {selectedStructure.code}</div>
                  )}
                  <div style={{ fontSize: '0.75rem', color: 'var(--theme-text-400)' }}>
                    Currency: {selectedStructure.currency || 'INR'}
                  </div>
                </div>

                {(selectedStructure.components || []).length > 0 && (
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.75rem', color: 'var(--theme-text-500)' }}>
                      Components
                    </div>
                    <div style={{ display: 'grid', gap: '0.5rem' }}>
                      {selectedStructure.components?.map((comp, idx) => (
                        <div
                          key={idx}
                          style={{
                            padding: '0.75rem',
                            background: 'var(--theme-elevation-50)',
                            borderRadius: 'var(--style-radius-s)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                        >
                          <div>
                            <div style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--theme-text-500)' }}>
                              {comp.label || 'Unnamed Component'}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--theme-text-400)' }}>
                              {comp.frequency} {comp.dueOffsetDays ? `(due in ${comp.dueOffsetDays} days)` : ''}
                            </div>
                          </div>
                          <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>
                            {formatCurrency(comp.amount || 0, selectedStructure.currency || 'INR')}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {(() => {
                  const { subtotal, taxAmount, total } = calculateTotals(selectedStructure)
                  return (
                    <div
                      style={{
                        padding: '1rem',
                        background: 'var(--theme-elevation-50)',
                        borderRadius: 'var(--style-radius-s)',
                        border: '1px solid var(--theme-border-color)',
                        display: 'grid',
                        gap: '0.5rem',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: 'var(--theme-text-500)' }}>
                        <span>Subtotal:</span>
                        <span>{formatCurrency(subtotal, selectedStructure.currency || 'INR')}</span>
                      </div>
                      {selectedStructure.taxRate && selectedStructure.taxRate > 0 && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: 'var(--theme-text-500)' }}>
                          <span>Tax ({selectedStructure.taxRate}%):</span>
                          <span>{formatCurrency(taxAmount, selectedStructure.currency || 'INR')}</span>
                        </div>
                      )}
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          paddingTop: '0.5rem',
                          borderTop: '1px solid var(--theme-border-color)',
                          fontSize: '1.1rem',
                          fontWeight: 600,
                          color: 'var(--theme-text-500)',
                        }}
                      >
                        <span>Total:</span>
                        <span>{formatCurrency(total, selectedStructure.currency || 'INR')}</span>
                      </div>
                    </div>
                  )
                })()}

                <Link
                  href={`/admin/collections/fee-structures/${selectedStructure.id}`}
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

export default FeePlanComposerView
