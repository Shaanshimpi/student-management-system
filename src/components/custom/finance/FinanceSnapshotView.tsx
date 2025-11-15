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

const formatCurrency = (amount: number | null | undefined): string => {
  if (amount === null || amount === undefined) return '₹0.00'
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(amount)
}

const FinanceSnapshotView = () => {
  const defaultHeaders = useMemo(() => ({ accept: 'application/json' }), [])
  const fetchJSON = useAdminFetch({ baseUrl: '/api', defaultHeaders })
  const { state: filters } = useAdminFilters()

  const [invoices, setInvoices] = useState<FeeInvoice[]>([])
  const [payments, setPayments] = useState<FeePayment[]>([])
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)
  const [dateRange, setDateRange] = useState<'all' | 'thisMonth' | 'lastMonth' | 'thisYear'>('all')

  useEffect(() => {
    let mounted = true
    const load = async () => {
      setStatus('loading')
      setError(null)

      const params = new URLSearchParams()
      params.set('limit', '1000')
      params.set('depth', '1')

      // Apply date range filter
      const now = new Date()
      if (dateRange === 'thisMonth') {
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
        params.set('where[issueDate][greater_than_equal]', startOfMonth.toISOString())
      } else if (dateRange === 'lastMonth') {
        const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
        const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0)
        params.set('where[issueDate][greater_than_equal]', startOfLastMonth.toISOString())
        params.set('where[issueDate][less_than_equal]', endOfLastMonth.toISOString())
      } else if (dateRange === 'thisYear') {
        const startOfYear = new Date(now.getFullYear(), 0, 1)
        params.set('where[issueDate][greater_than_equal]', startOfYear.toISOString())
      }

      try {
        const [invoicesRes, paymentsRes] = await Promise.all([
          fetchJSON<InvoicesResponse>(`/fee-invoices?${params.toString()}`).catch((err) => {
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
        if (err instanceof Error && err.name === 'AbortError') {
          return
        }
        console.error(err)
        setError(err instanceof Error ? err.message : 'Failed to load finance data')
        setStatus('error')
      }
    }
    void load()
    return () => {
      mounted = false
    }
  }, [fetchJSON, filters.instituteId, filters.branchId, dateRange])

  // Calculate metrics
  const metrics = useMemo(() => {
    const totalBilled = invoices.reduce((sum, inv) => sum + (inv.total ?? 0), 0)
    const totalCollected = payments.reduce((sum, pay) => sum + (pay.amount ?? 0), 0)
    const totalOutstanding = invoices.reduce((sum, inv) => sum + (inv.balance ?? 0), 0)
    const overdueAmount = invoices
      .filter((inv) => {
        if (!inv.dueDate || inv.balance === null || inv.balance === undefined || inv.balance <= 0) return false
        const due = new Date(inv.dueDate)
        const now = new Date()
        return due < now
      })
      .reduce((sum, inv) => sum + (inv.balance ?? 0), 0)

    const paidCount = invoices.filter((inv) => inv.status === 'paid').length
    const pendingCount = invoices.filter((inv) => inv.status === 'pending').length
    const overdueCount = invoices.filter((inv) => inv.status === 'overdue').length
    const partialCount = invoices.filter((inv) => inv.status === 'partial').length

    const collectionRate = totalBilled > 0 ? (totalCollected / totalBilled) * 100 : 0

    return {
      totalBilled,
      totalCollected,
      totalOutstanding,
      overdueAmount,
      paidCount,
      pendingCount,
      overdueCount,
      partialCount,
      collectionRate,
      totalInvoices: invoices.length,
      totalPayments: payments.length,
    }
  }, [invoices, payments])

  const handleExportCSV = () => {
    const csvRows = [
      ['Metric', 'Value'],
      ['Total Billed', formatCurrency(metrics.totalBilled)],
      ['Total Collected', formatCurrency(metrics.totalCollected)],
      ['Total Outstanding', formatCurrency(metrics.totalOutstanding)],
      ['Overdue Amount', formatCurrency(metrics.overdueAmount)],
      ['Collection Rate', `${metrics.collectionRate.toFixed(2)}%`],
      ['Total Invoices', metrics.totalInvoices.toString()],
      ['Paid Invoices', metrics.paidCount.toString()],
      ['Pending Invoices', metrics.pendingCount.toString()],
      ['Overdue Invoices', metrics.overdueCount.toString()],
      ['Partial Invoices', metrics.partialCount.toString()],
      ['Total Payments', metrics.totalPayments.toString()],
      ['Date Range', dateRange],
      ['Generated', new Date().toLocaleString()],
    ]

    const csvContent = csvRows.map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', `finance_snapshot_${new Date().toISOString().split('T')[0]}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  return (
    <Gutter>
      <div style={{ paddingBlock: '2rem', display: 'grid', gap: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', margin: 0 }}>Finance Snapshot</h1>
            <p style={{ color: 'var(--theme-text-400)', fontSize: '0.95rem', marginTop: '0.5rem' }}>
              Aggregated financial metrics and insights. Export data for monthly reporting.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={handleExportCSV}
              style={{
                padding: '0.5rem 1rem',
                background: 'var(--theme-success-500)',
                color: '#fff',
                border: 'none',
                borderRadius: 'var(--style-radius-s)',
                fontWeight: 600,
                fontSize: '0.9rem',
                cursor: 'pointer',
              }}
            >
              Export CSV
            </button>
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
        </div>

        <FilterToolbar />

        {/* Date Range Selector */}
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <label style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>Date Range:</label>
          {(['all', 'thisMonth', 'lastMonth', 'thisYear'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setDateRange(range)}
              style={{
                padding: '0.5rem 1rem',
                background: dateRange === range ? 'var(--theme-success-500)' : 'var(--theme-elevation-100)',
                color: dateRange === range ? '#fff' : 'var(--theme-text-500)',
                border: '1px solid var(--theme-border-color)',
                borderRadius: 'var(--style-radius-s)',
                cursor: 'pointer',
                fontWeight: dateRange === range ? 600 : 400,
                fontSize: '0.85rem',
                textTransform: 'capitalize',
              }}
            >
              {range === 'all' ? 'All Time' : range === 'thisMonth' ? 'This Month' : range === 'lastMonth' ? 'Last Month' : 'This Year'}
            </button>
          ))}
        </div>

        {status === 'loading' && <Banner type="default">Loading finance data…</Banner>}
        {status === 'error' && error && <Banner type="error">{error}</Banner>}

        {status === 'success' && (
          <>
            {/* Key Metrics */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '1rem',
              }}
            >
              <div
                style={{
                  padding: '1.5rem',
                  background: 'var(--theme-elevation-100)',
                  border: '1px solid var(--theme-border-color)',
                  borderRadius: 'var(--style-radius-m)',
                }}
              >
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.5rem' }}>
                  Total Billed
                </div>
                <div style={{ fontSize: '2rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>
                  {formatCurrency(metrics.totalBilled)}
                </div>
              </div>
              <div
                style={{
                  padding: '1.5rem',
                  background: 'var(--theme-elevation-100)',
                  border: '1px solid var(--theme-border-color)',
                  borderRadius: 'var(--style-radius-m)',
                }}
              >
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.5rem' }}>
                  Total Collected
                </div>
                <div style={{ fontSize: '2rem', fontWeight: 600, color: 'var(--theme-success-500)' }}>
                  {formatCurrency(metrics.totalCollected)}
                </div>
              </div>
              <div
                style={{
                  padding: '1.5rem',
                  background: 'var(--theme-elevation-100)',
                  border: '1px solid var(--theme-border-color)',
                  borderRadius: 'var(--style-radius-m)',
                }}
              >
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.5rem' }}>
                  Outstanding
                </div>
                <div style={{ fontSize: '2rem', fontWeight: 600, color: 'var(--theme-danger-500)' }}>
                  {formatCurrency(metrics.totalOutstanding)}
                </div>
              </div>
              <div
                style={{
                  padding: '1.5rem',
                  background: 'var(--theme-elevation-100)',
                  border: '1px solid var(--theme-border-color)',
                  borderRadius: 'var(--style-radius-m)',
                }}
              >
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.5rem' }}>
                  Overdue
                </div>
                <div style={{ fontSize: '2rem', fontWeight: 600, color: 'var(--theme-danger-500)' }}>
                  {formatCurrency(metrics.overdueAmount)}
                </div>
              </div>
            </div>

            {/* Secondary Metrics */}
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
                  Collection Rate
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>
                  {metrics.collectionRate.toFixed(1)}%
                </div>
                <div
                  style={{
                    height: '8px',
                    width: '100%',
                    borderRadius: '999px',
                    background: 'var(--theme-elevation-200)',
                    overflow: 'hidden',
                    marginTop: '0.5rem',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${Math.min(100, metrics.collectionRate)}%`,
                      background:
                        metrics.collectionRate >= 80
                          ? 'var(--theme-success-400)'
                          : metrics.collectionRate >= 60
                          ? 'var(--theme-warning-400)'
                          : 'var(--theme-danger-400)',
                      transition: 'width 0.3s ease',
                    }}
                  />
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
                  Total Invoices
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>{metrics.totalInvoices}</div>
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
                  Total Payments
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>{metrics.totalPayments}</div>
              </div>
            </div>

            {/* Invoice Status Breakdown */}
            <div>
              <h2 style={{ fontSize: '1.5rem', margin: 0, marginBottom: '1rem' }}>Invoice Status Breakdown</h2>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '1rem',
                }}
              >
                <div
                  style={{
                    padding: '1rem',
                    background: 'var(--theme-success-100)',
                    border: '1px solid var(--theme-success-400)',
                    borderRadius: 'var(--style-radius-m)',
                  }}
                >
                  <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.5rem' }}>
                    Paid
                  </div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--theme-success-600)' }}>{metrics.paidCount}</div>
                </div>
                <div
                  style={{
                    padding: '1rem',
                    background: 'var(--theme-warning-100)',
                    border: '1px solid var(--theme-warning-400)',
                    borderRadius: 'var(--style-radius-m)',
                  }}
                >
                  <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.5rem' }}>
                    Pending
                  </div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--theme-warning-600)' }}>{metrics.pendingCount}</div>
                </div>
                <div
                  style={{
                    padding: '1rem',
                    background: 'var(--theme-danger-100)',
                    border: '1px solid var(--theme-danger-400)',
                    borderRadius: 'var(--style-radius-m)',
                  }}
                >
                  <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.5rem' }}>
                    Overdue
                  </div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--theme-danger-600)' }}>{metrics.overdueCount}</div>
                </div>
                <div
                  style={{
                    padding: '1rem',
                    background: 'var(--theme-elevation-100)',
                    border: '1px solid var(--theme-border-color)',
                    borderRadius: 'var(--style-radius-m)',
                  }}
                >
                  <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--theme-text-300)', marginBottom: '0.5rem' }}>
                    Partial
                  </div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--theme-text-500)' }}>{metrics.partialCount}</div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </Gutter>
  )
}

export default FinanceSnapshotView


