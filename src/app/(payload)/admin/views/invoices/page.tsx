'use client'

import { AdminFilterProvider } from '@/lib/admin'
import InvoiceLedgerView from '@/components/custom/invoices/InvoiceLedgerView'

const InvoiceLedgerPage = () => (
  <AdminFilterProvider>
    <InvoiceLedgerView />
  </AdminFilterProvider>
)

export default InvoiceLedgerPage


