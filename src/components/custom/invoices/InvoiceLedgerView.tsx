'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState, type CSSProperties } from 'react'

import { Banner, Gutter, Pill } from '@payloadcms/ui'

import type { FeeInvoice, FeePayment } from '@/payload-types'
import FilterToolbar from '@/components/admin/FilterToolbar'
import { useAdminFetch, useAdminFilters } from '@/lib/admin'

type InvoicesResponse = {
  docs?: FeeInvoice[]
}

type PaymentsResponse = {
  docs?: FeePayment[]
}

type AgingBucket = {
  label: string
  range: [number, number] // days
  amount: number
  count: number
  invoices: FeeInvoice[]
}

const calculateAging = (dueDate: string | Date | undefined): number => {
  if (!dueDate) return 0
  const due = new Date(dueDate)
  const now = new Date()
  const diffTime = now.getTime() - due.getTime()
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
  return Math.max(0, diffDays)
}

const formatCurrency = (amount: number | null | undefined): string => {
  if (amount === null || amount === undefined) return '₹0.00'
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(amount)
}

const InvoiceLedgerView = () => {
  const defaultHeaders = useMemo(() => ({ accept: 'application/json' }), [])
  const fetchJSON = useAdminFetch({ baseUrl: '/api', defaultHeaders })
  const { state: filters } = useAdminFilters()

  const [invoices, setInvoices] = useState<FeeInvoice[]>([])
  const [payments, setPayments] = useState<FeePayment[]>([])
  const [selectedInvoice, setSelectedInvoice] = useState<FeeInvoice | null>(null)
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true
    const load = async () => {
      setStatus('loading')
      setError(null)

      const params = new URLSearchParams()
      params.set('limit', '1000')
      params.set('depth', '2')

      try {
        const [invoicesRes, paymentsRes] = await Promise.all([
          fetchJSON<InvoicesResponse>(`/fee-invoices?${params.toString()}`).catch((err) => {
            // Suppress AbortError - it's expected when filters change
            if (err instanceof Error && err.name === 'AbortError') {
              return { docs: [] }
            }
            throw err
          }),
          fetchJSON<PaymentsResponse>(`/fee-payments?limit=1000&depth=1`).catch((err) => {
            if (err instanceof Error && err.name === 'AbortError') {
              return { docs: [] }
            }
            throw err
          }),
        ])
        if (!mounted) return

        // Filter client-side by institute/branch if needed
        let filteredInvoices = invoicesRes.docs ?? []
        if (filters.instituteId || filters.branchId) {
          filteredInvoices = filteredInvoices.filter((inv) => {
            if (!inv.student || typeof inv.student !== 'object') return false
            const student = inv.student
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
          })
        }

        setInvoices(filteredInvoices)
        setPayments(paymentsRes.docs ?? [])
        setStatus('success')
      } catch (err) {
        if (!mounted) return
        // Only show non-abort errors to the user
        if (err instanceof Error && err.name === 'AbortError') {
          // Silently ignore abort errors - they're expected when filters change
          return
        }
        console.error(err)
        setError(err instanceof Error ? err.message : 'Failed to load invoices')
        setStatus('error')
      }
    }
    void load()
    return () => {
      mounted = false
    }
  }, [fetchJSON, filters.instituteId, filters.branchId])

  // Calculate aging buckets
  const agingBuckets = useMemo((): AgingBucket[] => {
    const buckets: AgingBucket[] = [
      { label: 'Current (0-30 days)', range: [0, 30], amount: 0, count: 0, invoices: [] },
      { label: '31-60 days', range: [31, 60], amount: 0, count: 0, invoices: [] },
      { label: '61-90 days', range: [61, 90], amount: 0, count: 0, invoices: [] },
      { label: 'Over 90 days', range: [91, Infinity], amount: 0, count: 0, invoices: [] },
    ]

    invoices.forEach((invoice) => {
      // Only include invoices with outstanding balance
      if (invoice.balance && invoice.balance > 0 && invoice.dueDate) {
        const aging = calculateAging(invoice.dueDate)
        const bucket = buckets.find(
          (b) => aging >= b.range[0] && (b.range[1] === Infinity || aging <= b.range[1]),
        )
        if (bucket) {
          bucket.amount += invoice.balance
          bucket.count++
          bucket.invoices.push(invoice)
        }
      }
    })

    return buckets
  }, [invoices])

  // Calculate summary metrics
  const summary = useMemo(() => {
    const totalBilled = invoices.reduce((sum, inv) => sum + (inv.total ?? 0), 0)
    const totalCollected = payments.reduce((sum, pay) => sum + (pay.amount ?? 0), 0)
    const totalOutstanding = invoices.reduce((sum, inv) => sum + (inv.balance ?? 0), 0)
    const overdueCount = invoices.filter(
      (inv) => inv.status === 'overdue' || (inv.dueDate && calculateAging(inv.dueDate) > 0 && inv.balance && inv.balance > 0),
    ).length

    return {
      totalBilled,
      totalCollected,
      totalOutstanding,
      overdueCount,
      paidCount: invoices.filter((inv) => inv.status === 'paid').length,
      pendingCount: invoices.filter((inv) => inv.status === 'pending').length,
    }
  }, [invoices, payments])

  const getStudentName = (invoice: FeeInvoice): string => {
    if (invoice.student && typeof invoice.student === 'object') {
      return invoice.student.displayName ?? invoice.student.admissionNumber ?? 'Student'
    }
    return 'Student'
  }

  const getMaxAmount = (): number => {
    return Math.max(...agingBuckets.map((b) => b.amount), 1)
  }

  return (
    <Gutter>
      <div style={{ paddingBlock: '2rem', display: 'grid', gap: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', margin: 0 }}>Invoice Ledger</h1>
            <p style={{ color: 'var(--theme-text-400)', fontSize: '0.95rem', marginTop: '0.5rem' }}>
              Track invoice aging, outstanding balances, and payment timelines. Click an invoice to view details.
            </p>
          </div>
          <Link
            href="/admin/collections/fee-invoices"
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

        {status === 'loading' && <Banner type="default">Loading invoices…</Banner>}
        {status === 'error' && error && <Banner type="error">{error}</Banner>}

        {status === 'success' && (
          <>
            {/* Summary Metrics */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '1rem',
              }}
            >
              <div
                style={{
                  padding: '1.25rem',
                  background: 'var(--theme-elevation-100)',
                  border: '1px solid var(--theme-border-color)',
                  borderRadius: 'var(--style-radius-m)',
                }}
              >
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.5rem' }}>
                  Total Billed
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>
                  {formatCurrency(summary.totalBilled)}
                </div>
              </div>
              <div
                style={{
                  padding: '1.25rem',
                  background: 'var(--theme-elevation-100)',
                  border: '1px solid var(--theme-border-color)',
                  borderRadius: 'var(--style-radius-m)',
                }}
              >
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.5rem' }}>
                  Total Collected
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--theme-success-500)' }}>
                  {formatCurrency(summary.totalCollected)}
                </div>
              </div>
              <div
                style={{
                  padding: '1.25rem',
                  background: 'var(--theme-elevation-100)',
                  border: '1px solid var(--theme-border-color)',
                  borderRadius: 'var(--style-radius-m)',
                }}
              >
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.5rem' }}>
                  Outstanding
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--theme-danger-500)' }}>
                  {formatCurrency(summary.totalOutstanding)}
                </div>
              </div>
              <div
                style={{
                  padding: '1.25rem',
                  background: 'var(--theme-elevation-100)',
                  border: '1px solid var(--theme-border-color)',
                  borderRadius: 'var(--style-radius-m)',
                }}
              >
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.5rem' }}>
                  Overdue Invoices
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--theme-danger-500)' }}>
                  {summary.overdueCount}
                </div>
              </div>
            </div>

            {/* Aging Buckets */}
            <div>
              <h2 style={{ fontSize: '1.5rem', margin: 0, marginBottom: '1rem' }}>Aging Analysis</h2>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                  gap: '1rem',
                }}
              >
                {agingBuckets.map((bucket) => {
                  const maxAmount = getMaxAmount()
                  const percentage = maxAmount > 0 ? (bucket.amount / maxAmount) * 100 : 0
                  const isUrgent = bucket.range[0] >= 61

                  return (
                    <div
                      key={bucket.label}
                      style={{
                        padding: '1.25rem',
                        background: 'var(--theme-elevation-100)',
                        border: '1px solid var(--theme-border-color)',
                        borderRadius: 'var(--style-radius-m)',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                      }}
                      onClick={() => {
                        if (bucket.invoices.length > 0) {
                          // Show first invoice or create a list view
                          setSelectedInvoice(bucket.invoices[0])
                        }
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
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                        <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>{bucket.label}</div>
                        {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                        <Pill
                          size="small"
                          {...({
                            style: {
                              background: isUrgent ? 'var(--theme-danger-400)' : 'var(--theme-warning-400)',
                              color: '#fff',
                            },
                          } as any)}
                        >
                          {bucket.count}
                        </Pill>
                      </div>
                      <div style={{ fontSize: '1.5rem', fontWeight: 600, color: isUrgent ? 'var(--theme-danger-500)' : 'var(--theme-text-500)', marginBottom: '0.75rem' }}>
                        {formatCurrency(bucket.amount)}
                      </div>
                      <div
                        style={{
                          height: '8px',
                          width: '100%',
                          borderRadius: '999px',
                          background: 'var(--theme-elevation-200)',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            height: '100%',
                            width: `${percentage}%`,
                            background: isUrgent ? 'var(--theme-danger-400)' : 'var(--theme-warning-400)',
                            transition: 'width 0.3s ease',
                          }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Invoice List by Status */}
            <div>
              <h2 style={{ fontSize: '1.5rem', margin: 0, marginBottom: '1rem' }}>Invoices by Status</h2>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                  gap: '1rem',
                }}
              >
                {['pending', 'partial', 'overdue', 'paid'].map((statusValue) => {
                  const statusInvoices = invoices.filter((inv) => inv.status === statusValue)
                  const statusTotal = statusInvoices.reduce((sum, inv) => sum + (inv.balance ?? 0), 0)

                  return (
                    <div
                      key={statusValue}
                      style={{
                        padding: '1rem',
                        background: 'var(--theme-elevation-100)',
                        border: '1px solid var(--theme-border-color)',
                        borderRadius: 'var(--style-radius-m)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                        <div style={{ fontSize: '0.9rem', fontWeight: 600, textTransform: 'capitalize', color: 'var(--theme-text-500)' }}>
                          {statusValue}
                        </div>
                        {/* @ts-ignore - Pill style prop not in types but works at runtime */}
                        <Pill
                          size="small"
                          {...({ style: { background: 'var(--theme-elevation-200)' } } as any)}
                        >
                          {statusInvoices.length}
                        </Pill>
                      </div>
                      <div style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>
                        {formatCurrency(statusTotal)}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Invoice Detail Drawer */}
            {selectedInvoice && (
              <>
                <div
                  style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(0, 0, 0, 0.5)',
                    zIndex: 999,
                  }}
                  onClick={() => setSelectedInvoice(null)}
                />
                <div
                  style={{
                    position: 'fixed',
                    right: 0,
                    top: 0,
                    bottom: 0,
                    width: '500px',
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
                    <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Invoice Details</h2>
                    <button
                      onClick={() => setSelectedInvoice(null)}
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
                          Invoice Number
                        </div>
                        <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>
                          {selectedInvoice.invoiceNumber}
                        </div>
                      </div>

                      <div>
                        <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.5rem' }}>
                          Student
                        </div>
                        <div style={{ fontSize: '0.9rem', color: 'var(--theme-text-500)' }}>
                          {getStudentName(selectedInvoice)}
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
                                selectedInvoice.status === 'paid'
                                  ? 'var(--theme-success-400)'
                                  : selectedInvoice.status === 'overdue'
                                  ? 'var(--theme-danger-400)'
                                  : selectedInvoice.status === 'partial'
                                  ? 'var(--theme-warning-400)'
                                  : 'var(--theme-text-400)',
                              color: '#fff',
                            },
                          } as any)}
                        >
                          {selectedInvoice.status ?? 'pending'}
                        </Pill>
                      </div>

                      <div>
                        <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.5rem' }}>
                          Dates
                        </div>
                        <div style={{ fontSize: '0.9rem', color: 'var(--theme-text-500)' }}>
                          <div>
                            Issue: {selectedInvoice.issueDate ? new Date(selectedInvoice.issueDate).toLocaleDateString() : '—'}
                          </div>
                          {selectedInvoice.dueDate && (
                            <div>
                              Due: {new Date(selectedInvoice.dueDate).toLocaleDateString()}
                              {selectedInvoice.dueDate && calculateAging(selectedInvoice.dueDate) > 0 && (
                                <span style={{ color: 'var(--theme-danger-500)', marginLeft: '0.5rem' }}>
                                  ({calculateAging(selectedInvoice.dueDate)} days overdue)
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {selectedInvoice.lineItems && selectedInvoice.lineItems.length > 0 && (
                        <div>
                          <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.5rem' }}>
                            Line Items
                          </div>
                          <div
                            style={{
                              background: 'var(--theme-elevation-50)',
                              borderRadius: 'var(--style-radius-s)',
                              padding: '0.75rem',
                              display: 'grid',
                              gap: '0.5rem',
                            }}
                          >
                            {selectedInvoice.lineItems.map((item, idx) => (
                              <div
                                key={idx}
                                style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  padding: '0.5rem',
                                  background: 'var(--theme-elevation-100)',
                                  borderRadius: 'var(--style-radius-s)',
                                }}
                              >
                                <span style={{ fontSize: '0.9rem', color: 'var(--theme-text-500)' }}>{item.label}</span>
                                <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>
                                  {formatCurrency(item.amount)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div
                        style={{
                          padding: '1rem',
                          background: 'var(--theme-elevation-50)',
                          borderRadius: 'var(--style-radius-s)',
                          border: '1px solid var(--theme-border-color)',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                          <span style={{ fontSize: '0.9rem', color: 'var(--theme-text-500)' }}>Subtotal:</span>
                          <span style={{ fontSize: '0.9rem', color: 'var(--theme-text-500)' }}>
                            {formatCurrency(
                              selectedInvoice.lineItems?.reduce((sum, item) => sum + (item.amount ?? 0), 0) ?? 0,
                            )}
                          </span>
                        </div>
                        {selectedInvoice.taxAmount && selectedInvoice.taxAmount > 0 && (
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                            <span style={{ fontSize: '0.9rem', color: 'var(--theme-text-500)' }}>Tax:</span>
                            <span style={{ fontSize: '0.9rem', color: 'var(--theme-text-500)' }}>
                              {formatCurrency(selectedInvoice.taxAmount)}
                            </span>
                          </div>
                        )}
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            paddingTop: '0.5rem',
                            borderTop: '1px solid var(--theme-border-color)',
                            marginTop: '0.5rem',
                          }}
                        >
                          <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>Total:</span>
                          <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>
                            {formatCurrency(selectedInvoice.total)}
                          </span>
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            paddingTop: '0.5rem',
                            borderTop: '1px solid var(--theme-border-color)',
                            marginTop: '0.5rem',
                          }}
                        >
                          <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--theme-danger-500)' }}>Balance:</span>
                          <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--theme-danger-500)' }}>
                            {formatCurrency(selectedInvoice.balance)}
                          </span>
                        </div>
                      </div>

                      {selectedInvoice.notes && (
                        <div>
                          <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.5rem' }}>
                            Notes
                          </div>
                          <div style={{ fontSize: '0.9rem', color: 'var(--theme-text-500)', whiteSpace: 'pre-wrap' }}>
                            {selectedInvoice.notes}
                          </div>
                        </div>
                      )}

                      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--theme-border-color)' }}>
                        <Link
                          href={`/admin/collections/fee-invoices/${selectedInvoice.id}`}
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
                          Edit Invoice
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </Gutter>
  )
}

export default InvoiceLedgerView

