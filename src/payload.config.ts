import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import {
  Batches,
  Branches,
  AttendanceRecords,
  ClassGroups,
  ClassSessions,
  Enrollments,
  FeeStructures,
  FeeInvoices,
  FeePayments,
  FinancialAid,
  Announcements,
  Events,
  Notifications,
  Tickets,
  MetricsSnapshots,
  ActivityLogs,
  GuardianProfiles,
  Institutes,
  Media,
  MentorProfiles,
  Modules,
  LeaveRequests,
  Roles,
  StaffProfiles,
  StudentProfiles,
  Subjects,
  Tracks,
  Users,
} from './collections'
import { Branding, PortalSettings, ReportTemplates } from './globals'
const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const adminConfig = {
  css: path.resolve(dirname, 'styles/admin.scss'),
  defaultTheme: 'light',
  localization: {
    defaultLocale: 'en',
    locales: [
      {
        label: 'English',
        code: 'en',
      },
      {
        label: 'Hindi',
        code: 'hi',
      },
      {
        label: 'Arabic',
        code: 'ar',
      },
    ],
  },
  meta: {
    titleSuffix: ' • Codehub Student Hub',
  },
  user: 'users',
  components: {
    beforeDashboard: ['@/components/admin/DashboardHero#DashboardHero'],
    beforeLogin: ['@/components/admin/LoginBranding#LoginBranding'],
    beforeNavLinks: ['@/components/admin/CustomViewsNav#CustomViewsNav'],
    afterNavLinks: ['@/components/admin/QuickLinks#QuickLinks'],
  },
  importMap: {
    baseDir: path.resolve(dirname),
  },
} satisfies Record<string, unknown>

// eslint-disable-next-line no-restricted-exports
export default buildConfig({
  admin: adminConfig as any,
  collections: [
    Users,
    Roles,
    StaffProfiles,
    MentorProfiles,
    StudentProfiles,
    GuardianProfiles,
    Institutes,
    Branches,
    Batches,
    Tracks,
    Modules,
    ClassGroups,
    Subjects,
    ClassSessions,
    Enrollments,
    AttendanceRecords,
    LeaveRequests,
    FeeStructures,
    FeeInvoices,
    FeePayments,
    FinancialAid,
    Announcements,
    Events,
    Notifications,
    Tickets,
    MetricsSnapshots,
    ActivityLogs,
    Media,
  ],
  globals: [Branding, PortalSettings, ReportTemplates],
  db: postgresAdapter({
    pool: {
      connectionString: process.env.POSTGRES_URL,
      ssl:
        process.env.POSTGRES_SSL_DISABLED === 'true'
          ? false
          : {
              rejectUnauthorized: false,
            },
    },
  }),
  editor: lexicalEditor({}),
  graphQL: {
    schemaOutputFile: path.resolve(dirname, 'generated-schema.graphql'),
  },
  secret: process.env.PAYLOAD_SECRET as string,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
})
