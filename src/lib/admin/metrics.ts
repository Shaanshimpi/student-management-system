import type { AttendanceRecord, FeeInvoice, Ticket } from '../../payload-types'

type AttendanceStatus = AttendanceRecord['status']

type AttendanceSummary = {
  totals: Record<AttendanceStatus, number>
  totalSessions: number
  attendanceRate: number
}

export const calculateAttendanceSummary = (
  records: Pick<AttendanceRecord, 'status'>[],
): AttendanceSummary => {
  const totals: Record<AttendanceStatus, number> = {
    present: 0,
    absent: 0,
    late: 0,
    excused: 0,
  }

  records.forEach((record) => {
    totals[record.status] = (totals[record.status] ?? 0) + 1
  })

  const totalSessions = Object.values(totals).reduce((acc, count) => acc + count, 0)
  const attendanceRate = totalSessions === 0 ? 0 : totals.present / totalSessions

  return {
    totals,
    totalSessions,
    attendanceRate,
  }
}

type AttendanceStreakOptions = {
  maxGapDays?: number
}

export const calculateAttendanceStreak = (
  records: Pick<AttendanceRecord, 'status' | 'date'>[],
  { maxGapDays = 1 }: AttendanceStreakOptions = {},
): number => {
  if (records.length === 0) return 0

  const sorted = [...records].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  )

  let streak = 0
  let previousDate: Date | undefined

  for (const record of sorted) {
    const currentDate = new Date(record.date)
    if (!previousDate) {
      if (record.status === 'present') {
        streak = 1
        previousDate = currentDate
        continue
      }
      break
    }

    const diffMs = previousDate.getTime() - currentDate.getTime()
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24))

    if (diffDays > maxGapDays) {
      break
    }

    if (record.status === 'present') {
      streak += 1
      previousDate = currentDate
    } else {
      break
    }
  }

  return streak
}

type AgingBucketKey = 'current' | '1-30' | '31-60' | '61-90' | '90+'

type AgingBuckets = Record<
  AgingBucketKey,
  {
    count: number
    balance: number
    invoices: number[]
  }
>

const defaultBuckets = (): AgingBuckets => ({
  current: { count: 0, balance: 0, invoices: [] },
  '1-30': { count: 0, balance: 0, invoices: [] },
  '31-60': { count: 0, balance: 0, invoices: [] },
  '61-90': { count: 0, balance: 0, invoices: [] },
  '90+': { count: 0, balance: 0, invoices: [] },
})

const getBucketKey = (daysPastDue: number): AgingBucketKey => {
  if (daysPastDue <= 0) return 'current'
  if (daysPastDue <= 30) return '1-30'
  if (daysPastDue <= 60) return '31-60'
  if (daysPastDue <= 90) return '61-90'
  return '90+'
}

export const groupInvoicesByAging = (
  invoices: Pick<FeeInvoice, 'id' | 'dueDate' | 'status' | 'balance'>[],
  referenceDate = new Date(),
): AgingBuckets => {
  const buckets = defaultBuckets()

  invoices.forEach((invoice) => {
    const balance = invoice.balance ?? 0
    if (balance <= 0 || invoice.status === 'paid' || invoice.status === 'cancelled') {
      buckets.current.count += 1
      buckets.current.balance += balance
      buckets.current.invoices.push(invoice.id)
      return
    }

    const dueDate = invoice.dueDate ? new Date(invoice.dueDate) : undefined
    const daysPastDue =
      dueDate === undefined
        ? 0
        : Math.floor((referenceDate.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24))

    const bucketKey = getBucketKey(daysPastDue)
    buckets[bucketKey].count += 1
    buckets[bucketKey].balance += balance
    buckets[bucketKey].invoices.push(invoice.id)
  })

  return buckets
}

type SlaStatus = 'on-track' | 'warning' | 'breached'

type TicketSlaSummary = {
  status: SlaStatus
  thresholdHours: number
  elapsedHours: number
}

const SLA_THRESHOLDS: Record<NonNullable<Ticket['priority']>, number> = {
  low: 72,
  medium: 48,
  high: 24,
  urgent: 8,
}

export const evaluateTicketSla = (
  ticket: Pick<Ticket, 'priority' | 'status' | 'createdAt'>,
  now = new Date(),
): TicketSlaSummary => {
  const thresholdHours = SLA_THRESHOLDS[ticket.priority ?? 'medium'] ?? SLA_THRESHOLDS.medium
  const createdAt = new Date(ticket.createdAt)
  const elapsedHours = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60)

  const isClosed =
    ticket.status === 'resolved' || ticket.status === 'closed' || ticket.status === undefined

  if (isClosed) {
    return {
      status: 'on-track',
      thresholdHours,
      elapsedHours,
    }
  }

  if (elapsedHours >= thresholdHours) {
    return {
      status: 'breached',
      thresholdHours,
      elapsedHours,
    }
  }

  if (elapsedHours >= thresholdHours * 0.75) {
    return {
      status: 'warning',
      thresholdHours,
      elapsedHours,
    }
  }

  return {
    status: 'on-track',
    thresholdHours,
    elapsedHours,
  }
}

