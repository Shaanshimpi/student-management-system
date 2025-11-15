import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_users_system_role" AS ENUM('superAdmin', 'instituteAdmin', 'mentor', 'student', 'guardian', 'admissions', 'staff');
  CREATE TYPE "public"."enum_mentor_profiles_availability_preferred_modes" AS ENUM('onsite', 'online', 'hybrid');
  CREATE TYPE "public"."enum_student_profiles_status" AS ENUM('prospect', 'enrolled', 'on-hold', 'graduated', 'dropped');
  CREATE TYPE "public"."enum_institutes_timezone" AS ENUM('UTC', 'Asia/Kolkata', 'Asia/Dubai', 'Europe/London', 'America/New_York');
  CREATE TYPE "public"."enum_branches_timezone" AS ENUM('UTC', 'Asia/Kolkata', 'Asia/Dubai', 'Europe/London', 'America/New_York');
  CREATE TYPE "public"."enum_tracks_level" AS ENUM('foundation', 'professional', 'advanced');
  CREATE TYPE "public"."enum_tracks_mode" AS ENUM('full-time', 'part-time', 'self-paced');
  CREATE TYPE "public"."enum_class_groups_schedule_day_of_week" AS ENUM('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday');
  CREATE TYPE "public"."enum_class_groups_mode" AS ENUM('onsite', 'online', 'hybrid');
  CREATE TYPE "public"."enum_subjects_category" AS ENUM('core', 'elective', 'capstone');
  CREATE TYPE "public"."enum_class_sessions_status" AS ENUM('scheduled', 'in-progress', 'completed', 'cancelled');
  CREATE TYPE "public"."enum_enrollments_status" AS ENUM('pending', 'active', 'completed', 'dropped');
  CREATE TYPE "public"."enum_enrollments_source" AS ENUM('website', 'referral', 'walkin', 'agency');
  CREATE TYPE "public"."enum_attendance_records_flags_type" AS ENUM('follow-up', 'guardian-notified', 'escalated');
  CREATE TYPE "public"."enum_attendance_records_status" AS ENUM('present', 'absent', 'late', 'excused');
  CREATE TYPE "public"."enum_leave_requests_approvals_status" AS ENUM('pending', 'approved', 'rejected');
  CREATE TYPE "public"."enum_leave_requests_requester_type" AS ENUM('student', 'mentor', 'staff');
  CREATE TYPE "public"."enum_leave_requests_status" AS ENUM('pending', 'approved', 'rejected', 'escalated');
  CREATE TYPE "public"."enum_fee_structures_components_frequency" AS ENUM('one-time', 'monthly', 'quarterly', 'per-module');
  CREATE TYPE "public"."enum_fee_structures_currency" AS ENUM('INR', 'USD', 'EUR');
  CREATE TYPE "public"."enum_fee_invoices_status" AS ENUM('pending', 'partial', 'paid', 'overdue', 'cancelled');
  CREATE TYPE "public"."enum_fee_payments_method" AS ENUM('cash', 'card', 'bank-transfer', 'upi', 'online');
  CREATE TYPE "public"."enum_fee_payments_status" AS ENUM('pending', 'completed', 'failed', 'refunded');
  CREATE TYPE "public"."enum_financial_aid_type" AS ENUM('scholarship', 'discount', 'grant', 'loan');
  CREATE TYPE "public"."enum_financial_aid_status" AS ENUM('approved', 'pending', 'revoked');
  CREATE TYPE "public"."enum_announcements_channels" AS ENUM('email', 'sms', 'push', 'in-app');
  CREATE TYPE "public"."enum_announcements_priority" AS ENUM('low', 'normal', 'high', 'critical');
  CREATE TYPE "public"."enum_notifications_channels" AS ENUM('email', 'sms', 'push', 'in-app');
  CREATE TYPE "public"."enum_notifications_status" AS ENUM('draft', 'scheduled', 'sent', 'failed');
  CREATE TYPE "public"."enum_tickets_priority" AS ENUM('low', 'medium', 'high', 'urgent');
  CREATE TYPE "public"."enum_tickets_status" AS ENUM('open', 'in-progress', 'resolved', 'closed');
  CREATE TYPE "public"."enum_metrics_snapshots_type" AS ENUM('attendance', 'finance', 'academic', 'placement');
  CREATE TYPE "public"."enum_activity_logs_module" AS ENUM('enrollment', 'attendance', 'finance', 'curriculum', 'engagement', 'system');
  CREATE TYPE "public"."enum_portal_settings_communication_channels" AS ENUM('email', 'sms', 'push');
  CREATE TYPE "public"."enum_portal_settings_escalation_policy_role" AS ENUM('schoolAdmin', 'principal', 'finance');
  CREATE TYPE "public"."enum_portal_settings_default_widgets" AS ENUM('attendance-summary', 'fee-status', 'upcoming-events', 'announcements');
  CREATE TYPE "public"."enum_portal_settings_default_locale" AS ENUM('en-US', 'en-GB', 'hi-IN', 'ar');
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"first_name" varchar NOT NULL,
  	"last_name" varchar NOT NULL,
  	"avatar_id" integer,
  	"display_name" varchar,
  	"system_role" "enum_users_system_role" DEFAULT 'superAdmin' NOT NULL,
  	"is_active" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "users_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"roles_id" integer,
  	"institutes_id" integer,
  	"branches_id" integer,
  	"batches_id" integer
  );
  
  CREATE TABLE "roles" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"institute_id" integer,
  	"description" varchar,
  	"permissions" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "staff_profiles_documents" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"file_id" integer,
  	"label" varchar
  );
  
  CREATE TABLE "staff_profiles" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"user_id" integer NOT NULL,
  	"institute_id" integer,
  	"branch_id" integer,
  	"title" varchar,
  	"department" varchar,
  	"joined_on" timestamp(3) with time zone,
  	"notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "mentor_profiles_expertise" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar
  );
  
  CREATE TABLE "mentor_profiles_availability_preferred_modes" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_mentor_profiles_availability_preferred_modes",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "mentor_profiles" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"user_id" integer NOT NULL,
  	"primary_institute_id" integer,
  	"primary_branch_id" integer,
  	"bio" varchar,
  	"experience_years" numeric,
  	"availability_weekly_hours" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "student_profiles_emergency_contacts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"phone" varchar,
  	"relation" varchar
  );
  
  CREATE TABLE "student_profiles_documents" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"file_id" integer,
  	"label" varchar
  );
  
  CREATE TABLE "student_profiles" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"user_id" integer,
  	"institute_id" integer NOT NULL,
  	"branch_id" integer,
  	"batch_id" integer,
  	"status" "enum_student_profiles_status" DEFAULT 'enrolled',
  	"admission_number" varchar,
  	"enrollment_date" timestamp(3) with time zone,
  	"notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "guardian_profiles" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"user_id" integer,
  	"primary_contact_name" varchar NOT NULL,
  	"relationship_to_student" varchar,
  	"phone" varchar,
  	"email" varchar,
  	"address" varchar,
  	"notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "guardian_profiles_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"student_profiles_id" integer
  );
  
  CREATE TABLE "institutes_policies" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"details" varchar
  );
  
  CREATE TABLE "institutes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"code" varchar NOT NULL,
  	"description" varchar,
  	"branding_logo_id" integer,
  	"branding_primary_color" varchar,
  	"branding_secondary_color" varchar,
  	"phone" varchar,
  	"email" varchar,
  	"address_line1" varchar,
  	"address_line2" varchar,
  	"address_city" varchar,
  	"address_state" varchar,
  	"address_postal_code" varchar,
  	"address_country" varchar,
  	"timezone" "enum_institutes_timezone" DEFAULT 'Asia/Kolkata' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "branches_notes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"body" varchar
  );
  
  CREATE TABLE "branches" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"institute_id" integer NOT NULL,
  	"name" varchar NOT NULL,
  	"code" varchar NOT NULL,
  	"description" varchar,
  	"timezone" "enum_branches_timezone" DEFAULT 'Asia/Kolkata',
  	"is_primary" boolean DEFAULT false,
  	"address_line1" varchar,
  	"address_line2" varchar,
  	"address_city" varchar,
  	"address_state" varchar,
  	"address_postal_code" varchar,
  	"address_country" varchar,
  	"location" geometry(Point),
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "batches" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"institute_id" integer NOT NULL,
  	"name" varchar NOT NULL,
  	"start_date" timestamp(3) with time zone NOT NULL,
  	"end_date" timestamp(3) with time zone,
  	"is_active" boolean DEFAULT true,
  	"capacity" numeric,
  	"notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "tracks_outcomes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"description" varchar
  );
  
  CREATE TABLE "tracks_resources" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"link" varchar
  );
  
  CREATE TABLE "tracks" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"institute_id" integer NOT NULL,
  	"name" varchar NOT NULL,
  	"code" varchar NOT NULL,
  	"level" "enum_tracks_level" DEFAULT 'professional',
  	"mode" "enum_tracks_mode" DEFAULT 'full-time',
  	"duration_weeks" numeric,
  	"summary" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "modules_objectives" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"description" varchar
  );
  
  CREATE TABLE "modules_deliverables" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar
  );
  
  CREATE TABLE "modules_resources" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"link" varchar
  );
  
  CREATE TABLE "modules" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"track_id" integer NOT NULL,
  	"name" varchar NOT NULL,
  	"sequence" numeric,
  	"duration_weeks" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "class_groups_schedule" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"day_of_week" "enum_class_groups_schedule_day_of_week",
  	"start_time" varchar,
  	"end_time" varchar,
  	"location" varchar
  );
  
  CREATE TABLE "class_groups" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"track_id" integer NOT NULL,
  	"batch_id" integer NOT NULL,
  	"branch_id" integer,
  	"mode" "enum_class_groups_mode" DEFAULT 'onsite',
  	"start_date" timestamp(3) with time zone,
  	"end_date" timestamp(3) with time zone,
  	"capacity" numeric,
  	"notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "class_groups_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"mentor_profiles_id" integer,
  	"student_profiles_id" integer
  );
  
  CREATE TABLE "subjects_resources" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"link" varchar
  );
  
  CREATE TABLE "subjects" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"track_id" integer NOT NULL,
  	"name" varchar NOT NULL,
  	"code" varchar,
  	"category" "enum_subjects_category" DEFAULT 'core',
  	"description" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "subjects_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"modules_id" integer,
  	"mentor_profiles_id" integer
  );
  
  CREATE TABLE "class_sessions" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"class_group_id" integer NOT NULL,
  	"module_id" integer,
  	"subject_id" integer,
  	"mentor_id" integer,
  	"date" timestamp(3) with time zone NOT NULL,
  	"start_time" varchar,
  	"end_time" varchar,
  	"location" varchar,
  	"status" "enum_class_sessions_status" DEFAULT 'scheduled',
  	"recording_link" varchar,
  	"notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "enrollments" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"enrollment_number" varchar NOT NULL,
  	"student_id" integer NOT NULL,
  	"batch_id" integer NOT NULL,
  	"track_id" integer,
  	"class_group_id" integer,
  	"status" "enum_enrollments_status" DEFAULT 'active',
  	"joined_on" timestamp(3) with time zone,
  	"left_on" timestamp(3) with time zone,
  	"source" "enum_enrollments_source",
  	"notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "attendance_records_flags" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"type" "enum_attendance_records_flags_type",
  	"note" varchar
  );
  
  CREATE TABLE "attendance_records" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"date" timestamp(3) with time zone NOT NULL,
  	"class_session_id" integer NOT NULL,
  	"student_id" integer NOT NULL,
  	"mentor_id" integer,
  	"status" "enum_attendance_records_status" DEFAULT 'present' NOT NULL,
  	"remarks" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "leave_requests_approvals" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"reviewer_id" integer,
  	"status" "enum_leave_requests_approvals_status" DEFAULT 'pending',
  	"comment" varchar,
  	"timestamp" timestamp(3) with time zone
  );
  
  CREATE TABLE "leave_requests_attachments" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"file_id" integer,
  	"label" varchar
  );
  
  CREATE TABLE "leave_requests" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"requester_type" "enum_leave_requests_requester_type" DEFAULT 'student' NOT NULL,
  	"student_id" integer,
  	"mentor_id" integer,
  	"staff_id" integer,
  	"subject" varchar NOT NULL,
  	"reason" varchar NOT NULL,
  	"start_date" timestamp(3) with time zone NOT NULL,
  	"end_date" timestamp(3) with time zone,
  	"status" "enum_leave_requests_status" DEFAULT 'pending',
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "fee_structures_components" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"amount" numeric NOT NULL,
  	"frequency" "enum_fee_structures_components_frequency" DEFAULT 'one-time',
  	"due_offset_days" numeric
  );
  
  CREATE TABLE "fee_structures" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"institute_id" integer NOT NULL,
  	"batch_id" integer,
  	"track_id" integer,
  	"name" varchar NOT NULL,
  	"code" varchar,
  	"currency" "enum_fee_structures_currency" DEFAULT 'INR',
  	"tax_rate" numeric,
  	"notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "fee_invoices_line_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"amount" numeric NOT NULL
  );
  
  CREATE TABLE "fee_invoices_discounts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"amount" numeric
  );
  
  CREATE TABLE "fee_invoices" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"invoice_number" varchar NOT NULL,
  	"student_id" integer NOT NULL,
  	"enrollment_id" integer,
  	"fee_structure_id" integer NOT NULL,
  	"issue_date" timestamp(3) with time zone NOT NULL,
  	"due_date" timestamp(3) with time zone,
  	"status" "enum_fee_invoices_status" DEFAULT 'pending',
  	"tax_amount" numeric,
  	"total" numeric NOT NULL,
  	"balance" numeric NOT NULL,
  	"notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "fee_payments_attachments" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"file_id" integer,
  	"label" varchar
  );
  
  CREATE TABLE "fee_payments" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"receipt_number" varchar NOT NULL,
  	"invoice_id" integer NOT NULL,
  	"amount" numeric NOT NULL,
  	"payment_date" timestamp(3) with time zone NOT NULL,
  	"method" "enum_fee_payments_method" DEFAULT 'online',
  	"status" "enum_fee_payments_status" DEFAULT 'completed',
  	"reference" varchar,
  	"received_by_id" integer,
  	"notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "financial_aid" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"type" "enum_financial_aid_type" DEFAULT 'scholarship',
  	"student_id" integer NOT NULL,
  	"batch_id" integer,
  	"amount" numeric NOT NULL,
  	"effective_from" timestamp(3) with time zone,
  	"effective_to" timestamp(3) with time zone,
  	"status" "enum_financial_aid_status" DEFAULT 'approved',
  	"conditions" varchar,
  	"notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "announcements_channels" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_announcements_channels",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "announcements_attachments" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"file_id" integer,
  	"label" varchar
  );
  
  CREATE TABLE "announcements" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"institute_id" integer NOT NULL,
  	"title" varchar NOT NULL,
  	"body" jsonb NOT NULL,
  	"priority" "enum_announcements_priority" DEFAULT 'normal',
  	"publish_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "announcements_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"branches_id" integer,
  	"class_groups_id" integer,
  	"roles_id" integer
  );
  
  CREATE TABLE "events" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"institute_id" integer NOT NULL,
  	"name" varchar NOT NULL,
  	"description" jsonb,
  	"start_date_time" timestamp(3) with time zone NOT NULL,
  	"end_date_time" timestamp(3) with time zone,
  	"location" varchar,
  	"is_mandatory" boolean DEFAULT false,
  	"rsvp_required" boolean DEFAULT false,
  	"rsvp_max_attendees" numeric,
  	"rsvp_deadline" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "events_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"branches_id" integer,
  	"class_groups_id" integer,
  	"roles_id" integer
  );
  
  CREATE TABLE "notifications_channels" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_notifications_channels",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "notifications" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"message" varchar NOT NULL,
  	"status" "enum_notifications_status" DEFAULT 'draft',
  	"sent_at" timestamp(3) with time zone,
  	"announcement_id" integer,
  	"event_id" integer,
  	"payload" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "notifications_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "tickets_comments" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"author_id" integer,
  	"message" varchar,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "tickets_attachments" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"file_id" integer,
  	"label" varchar
  );
  
  CREATE TABLE "tickets" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"subject" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"priority" "enum_tickets_priority" DEFAULT 'medium',
  	"status" "enum_tickets_status" DEFAULT 'open',
  	"requester_user_id" integer,
  	"requester_guardian_id" integer,
  	"requester_student_id" integer,
  	"assigned_to_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "metrics_snapshots" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"institute_id" integer,
  	"branch_id" integer,
  	"class_group_id" integer,
  	"type" "enum_metrics_snapshots_type" NOT NULL,
  	"snapshot_date" timestamp(3) with time zone NOT NULL,
  	"data" jsonb NOT NULL,
  	"notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "activity_logs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"action" varchar NOT NULL,
  	"module" "enum_activity_logs_module" DEFAULT 'system',
  	"actor_id" integer,
  	"institute_id" integer,
  	"target_collection" varchar,
  	"target_id" varchar,
  	"details" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_thumbnail_url" varchar,
  	"sizes_thumbnail_width" numeric,
  	"sizes_thumbnail_height" numeric,
  	"sizes_thumbnail_mime_type" varchar,
  	"sizes_thumbnail_filesize" numeric,
  	"sizes_thumbnail_filename" varchar
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer,
  	"roles_id" integer,
  	"staff_profiles_id" integer,
  	"mentor_profiles_id" integer,
  	"student_profiles_id" integer,
  	"guardian_profiles_id" integer,
  	"institutes_id" integer,
  	"branches_id" integer,
  	"batches_id" integer,
  	"tracks_id" integer,
  	"modules_id" integer,
  	"class_groups_id" integer,
  	"subjects_id" integer,
  	"class_sessions_id" integer,
  	"enrollments_id" integer,
  	"attendance_records_id" integer,
  	"leave_requests_id" integer,
  	"fee_structures_id" integer,
  	"fee_invoices_id" integer,
  	"fee_payments_id" integer,
  	"financial_aid_id" integer,
  	"announcements_id" integer,
  	"events_id" integer,
  	"notifications_id" integer,
  	"tickets_id" integer,
  	"metrics_snapshots_id" integer,
  	"activity_logs_id" integer,
  	"media_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "branding" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"site_title" varchar NOT NULL,
  	"primary_color" varchar DEFAULT '#0E5CAD' NOT NULL,
  	"secondary_color" varchar DEFAULT '#FDBA4D' NOT NULL,
  	"logo_id" integer NOT NULL,
  	"login_illustration_id" integer,
  	"tagline" varchar,
  	"welcome_message" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "portal_settings_communication_channels" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_portal_settings_communication_channels",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "portal_settings_escalation_policy" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"role" "enum_portal_settings_escalation_policy_role",
  	"response_time_hours" numeric
  );
  
  CREATE TABLE "portal_settings_default_widgets" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_portal_settings_default_widgets",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "portal_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"allow_guardian_access" boolean DEFAULT true,
  	"allow_student_self_service" boolean DEFAULT true,
  	"default_locale" "enum_portal_settings_default_locale" DEFAULT 'en-US',
  	"dashboard_message" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users" ADD CONSTRAINT "users_avatar_id_media_id_fk" FOREIGN KEY ("avatar_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "users_rels" ADD CONSTRAINT "users_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_rels" ADD CONSTRAINT "users_rels_roles_fk" FOREIGN KEY ("roles_id") REFERENCES "public"."roles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_rels" ADD CONSTRAINT "users_rels_institutes_fk" FOREIGN KEY ("institutes_id") REFERENCES "public"."institutes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_rels" ADD CONSTRAINT "users_rels_branches_fk" FOREIGN KEY ("branches_id") REFERENCES "public"."branches"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_rels" ADD CONSTRAINT "users_rels_batches_fk" FOREIGN KEY ("batches_id") REFERENCES "public"."batches"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "roles" ADD CONSTRAINT "roles_institute_id_institutes_id_fk" FOREIGN KEY ("institute_id") REFERENCES "public"."institutes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "staff_profiles_documents" ADD CONSTRAINT "staff_profiles_documents_file_id_media_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "staff_profiles_documents" ADD CONSTRAINT "staff_profiles_documents_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."staff_profiles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "staff_profiles" ADD CONSTRAINT "staff_profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "staff_profiles" ADD CONSTRAINT "staff_profiles_institute_id_institutes_id_fk" FOREIGN KEY ("institute_id") REFERENCES "public"."institutes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "staff_profiles" ADD CONSTRAINT "staff_profiles_branch_id_branches_id_fk" FOREIGN KEY ("branch_id") REFERENCES "public"."branches"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "mentor_profiles_expertise" ADD CONSTRAINT "mentor_profiles_expertise_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."mentor_profiles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "mentor_profiles_availability_preferred_modes" ADD CONSTRAINT "mentor_profiles_availability_preferred_modes_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."mentor_profiles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "mentor_profiles" ADD CONSTRAINT "mentor_profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "mentor_profiles" ADD CONSTRAINT "mentor_profiles_primary_institute_id_institutes_id_fk" FOREIGN KEY ("primary_institute_id") REFERENCES "public"."institutes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "mentor_profiles" ADD CONSTRAINT "mentor_profiles_primary_branch_id_branches_id_fk" FOREIGN KEY ("primary_branch_id") REFERENCES "public"."branches"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "student_profiles_emergency_contacts" ADD CONSTRAINT "student_profiles_emergency_contacts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."student_profiles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "student_profiles_documents" ADD CONSTRAINT "student_profiles_documents_file_id_media_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "student_profiles_documents" ADD CONSTRAINT "student_profiles_documents_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."student_profiles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "student_profiles" ADD CONSTRAINT "student_profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "student_profiles" ADD CONSTRAINT "student_profiles_institute_id_institutes_id_fk" FOREIGN KEY ("institute_id") REFERENCES "public"."institutes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "student_profiles" ADD CONSTRAINT "student_profiles_branch_id_branches_id_fk" FOREIGN KEY ("branch_id") REFERENCES "public"."branches"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "student_profiles" ADD CONSTRAINT "student_profiles_batch_id_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batches"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "guardian_profiles" ADD CONSTRAINT "guardian_profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "guardian_profiles_rels" ADD CONSTRAINT "guardian_profiles_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."guardian_profiles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "guardian_profiles_rels" ADD CONSTRAINT "guardian_profiles_rels_student_profiles_fk" FOREIGN KEY ("student_profiles_id") REFERENCES "public"."student_profiles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "institutes_policies" ADD CONSTRAINT "institutes_policies_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."institutes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "institutes" ADD CONSTRAINT "institutes_branding_logo_id_media_id_fk" FOREIGN KEY ("branding_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "branches_notes" ADD CONSTRAINT "branches_notes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."branches"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "branches" ADD CONSTRAINT "branches_institute_id_institutes_id_fk" FOREIGN KEY ("institute_id") REFERENCES "public"."institutes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "batches" ADD CONSTRAINT "batches_institute_id_institutes_id_fk" FOREIGN KEY ("institute_id") REFERENCES "public"."institutes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "tracks_outcomes" ADD CONSTRAINT "tracks_outcomes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."tracks"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tracks_resources" ADD CONSTRAINT "tracks_resources_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."tracks"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tracks" ADD CONSTRAINT "tracks_institute_id_institutes_id_fk" FOREIGN KEY ("institute_id") REFERENCES "public"."institutes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "modules_objectives" ADD CONSTRAINT "modules_objectives_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."modules"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "modules_deliverables" ADD CONSTRAINT "modules_deliverables_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."modules"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "modules_resources" ADD CONSTRAINT "modules_resources_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."modules"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "modules" ADD CONSTRAINT "modules_track_id_tracks_id_fk" FOREIGN KEY ("track_id") REFERENCES "public"."tracks"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "class_groups_schedule" ADD CONSTRAINT "class_groups_schedule_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."class_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "class_groups" ADD CONSTRAINT "class_groups_track_id_tracks_id_fk" FOREIGN KEY ("track_id") REFERENCES "public"."tracks"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "class_groups" ADD CONSTRAINT "class_groups_batch_id_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batches"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "class_groups" ADD CONSTRAINT "class_groups_branch_id_branches_id_fk" FOREIGN KEY ("branch_id") REFERENCES "public"."branches"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "class_groups_rels" ADD CONSTRAINT "class_groups_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."class_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "class_groups_rels" ADD CONSTRAINT "class_groups_rels_mentor_profiles_fk" FOREIGN KEY ("mentor_profiles_id") REFERENCES "public"."mentor_profiles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "class_groups_rels" ADD CONSTRAINT "class_groups_rels_student_profiles_fk" FOREIGN KEY ("student_profiles_id") REFERENCES "public"."student_profiles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "subjects_resources" ADD CONSTRAINT "subjects_resources_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."subjects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "subjects" ADD CONSTRAINT "subjects_track_id_tracks_id_fk" FOREIGN KEY ("track_id") REFERENCES "public"."tracks"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "subjects_rels" ADD CONSTRAINT "subjects_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."subjects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "subjects_rels" ADD CONSTRAINT "subjects_rels_modules_fk" FOREIGN KEY ("modules_id") REFERENCES "public"."modules"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "subjects_rels" ADD CONSTRAINT "subjects_rels_mentor_profiles_fk" FOREIGN KEY ("mentor_profiles_id") REFERENCES "public"."mentor_profiles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "class_sessions" ADD CONSTRAINT "class_sessions_class_group_id_class_groups_id_fk" FOREIGN KEY ("class_group_id") REFERENCES "public"."class_groups"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "class_sessions" ADD CONSTRAINT "class_sessions_module_id_modules_id_fk" FOREIGN KEY ("module_id") REFERENCES "public"."modules"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "class_sessions" ADD CONSTRAINT "class_sessions_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "class_sessions" ADD CONSTRAINT "class_sessions_mentor_id_mentor_profiles_id_fk" FOREIGN KEY ("mentor_id") REFERENCES "public"."mentor_profiles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_student_id_student_profiles_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."student_profiles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_batch_id_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batches"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_track_id_tracks_id_fk" FOREIGN KEY ("track_id") REFERENCES "public"."tracks"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_class_group_id_class_groups_id_fk" FOREIGN KEY ("class_group_id") REFERENCES "public"."class_groups"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "attendance_records_flags" ADD CONSTRAINT "attendance_records_flags_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."attendance_records"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "attendance_records" ADD CONSTRAINT "attendance_records_class_session_id_class_sessions_id_fk" FOREIGN KEY ("class_session_id") REFERENCES "public"."class_sessions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "attendance_records" ADD CONSTRAINT "attendance_records_student_id_student_profiles_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."student_profiles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "attendance_records" ADD CONSTRAINT "attendance_records_mentor_id_mentor_profiles_id_fk" FOREIGN KEY ("mentor_id") REFERENCES "public"."mentor_profiles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "leave_requests_approvals" ADD CONSTRAINT "leave_requests_approvals_reviewer_id_staff_profiles_id_fk" FOREIGN KEY ("reviewer_id") REFERENCES "public"."staff_profiles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "leave_requests_approvals" ADD CONSTRAINT "leave_requests_approvals_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."leave_requests"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "leave_requests_attachments" ADD CONSTRAINT "leave_requests_attachments_file_id_media_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "leave_requests_attachments" ADD CONSTRAINT "leave_requests_attachments_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."leave_requests"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "leave_requests" ADD CONSTRAINT "leave_requests_student_id_student_profiles_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."student_profiles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "leave_requests" ADD CONSTRAINT "leave_requests_mentor_id_mentor_profiles_id_fk" FOREIGN KEY ("mentor_id") REFERENCES "public"."mentor_profiles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "leave_requests" ADD CONSTRAINT "leave_requests_staff_id_staff_profiles_id_fk" FOREIGN KEY ("staff_id") REFERENCES "public"."staff_profiles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fee_structures_components" ADD CONSTRAINT "fee_structures_components_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."fee_structures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fee_structures" ADD CONSTRAINT "fee_structures_institute_id_institutes_id_fk" FOREIGN KEY ("institute_id") REFERENCES "public"."institutes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fee_structures" ADD CONSTRAINT "fee_structures_batch_id_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batches"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fee_structures" ADD CONSTRAINT "fee_structures_track_id_tracks_id_fk" FOREIGN KEY ("track_id") REFERENCES "public"."tracks"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fee_invoices_line_items" ADD CONSTRAINT "fee_invoices_line_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."fee_invoices"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fee_invoices_discounts" ADD CONSTRAINT "fee_invoices_discounts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."fee_invoices"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fee_invoices" ADD CONSTRAINT "fee_invoices_student_id_student_profiles_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."student_profiles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fee_invoices" ADD CONSTRAINT "fee_invoices_enrollment_id_enrollments_id_fk" FOREIGN KEY ("enrollment_id") REFERENCES "public"."enrollments"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fee_invoices" ADD CONSTRAINT "fee_invoices_fee_structure_id_fee_structures_id_fk" FOREIGN KEY ("fee_structure_id") REFERENCES "public"."fee_structures"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fee_payments_attachments" ADD CONSTRAINT "fee_payments_attachments_file_id_media_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fee_payments_attachments" ADD CONSTRAINT "fee_payments_attachments_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."fee_payments"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fee_payments" ADD CONSTRAINT "fee_payments_invoice_id_fee_invoices_id_fk" FOREIGN KEY ("invoice_id") REFERENCES "public"."fee_invoices"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fee_payments" ADD CONSTRAINT "fee_payments_received_by_id_staff_profiles_id_fk" FOREIGN KEY ("received_by_id") REFERENCES "public"."staff_profiles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "financial_aid" ADD CONSTRAINT "financial_aid_student_id_student_profiles_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."student_profiles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "financial_aid" ADD CONSTRAINT "financial_aid_batch_id_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batches"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "announcements_channels" ADD CONSTRAINT "announcements_channels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."announcements"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "announcements_attachments" ADD CONSTRAINT "announcements_attachments_file_id_media_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "announcements_attachments" ADD CONSTRAINT "announcements_attachments_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."announcements"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "announcements" ADD CONSTRAINT "announcements_institute_id_institutes_id_fk" FOREIGN KEY ("institute_id") REFERENCES "public"."institutes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "announcements_rels" ADD CONSTRAINT "announcements_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."announcements"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "announcements_rels" ADD CONSTRAINT "announcements_rels_branches_fk" FOREIGN KEY ("branches_id") REFERENCES "public"."branches"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "announcements_rels" ADD CONSTRAINT "announcements_rels_class_groups_fk" FOREIGN KEY ("class_groups_id") REFERENCES "public"."class_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "announcements_rels" ADD CONSTRAINT "announcements_rels_roles_fk" FOREIGN KEY ("roles_id") REFERENCES "public"."roles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events" ADD CONSTRAINT "events_institute_id_institutes_id_fk" FOREIGN KEY ("institute_id") REFERENCES "public"."institutes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "events_rels" ADD CONSTRAINT "events_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_rels" ADD CONSTRAINT "events_rels_branches_fk" FOREIGN KEY ("branches_id") REFERENCES "public"."branches"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_rels" ADD CONSTRAINT "events_rels_class_groups_fk" FOREIGN KEY ("class_groups_id") REFERENCES "public"."class_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_rels" ADD CONSTRAINT "events_rels_roles_fk" FOREIGN KEY ("roles_id") REFERENCES "public"."roles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notifications_channels" ADD CONSTRAINT "notifications_channels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."notifications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notifications" ADD CONSTRAINT "notifications_announcement_id_announcements_id_fk" FOREIGN KEY ("announcement_id") REFERENCES "public"."announcements"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "notifications" ADD CONSTRAINT "notifications_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "notifications_rels" ADD CONSTRAINT "notifications_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."notifications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notifications_rels" ADD CONSTRAINT "notifications_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tickets_comments" ADD CONSTRAINT "tickets_comments_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "tickets_comments" ADD CONSTRAINT "tickets_comments_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."tickets"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tickets_attachments" ADD CONSTRAINT "tickets_attachments_file_id_media_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "tickets_attachments" ADD CONSTRAINT "tickets_attachments_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."tickets"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tickets" ADD CONSTRAINT "tickets_requester_user_id_users_id_fk" FOREIGN KEY ("requester_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "tickets" ADD CONSTRAINT "tickets_requester_guardian_id_guardian_profiles_id_fk" FOREIGN KEY ("requester_guardian_id") REFERENCES "public"."guardian_profiles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "tickets" ADD CONSTRAINT "tickets_requester_student_id_student_profiles_id_fk" FOREIGN KEY ("requester_student_id") REFERENCES "public"."student_profiles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "tickets" ADD CONSTRAINT "tickets_assigned_to_id_staff_profiles_id_fk" FOREIGN KEY ("assigned_to_id") REFERENCES "public"."staff_profiles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "metrics_snapshots" ADD CONSTRAINT "metrics_snapshots_institute_id_institutes_id_fk" FOREIGN KEY ("institute_id") REFERENCES "public"."institutes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "metrics_snapshots" ADD CONSTRAINT "metrics_snapshots_branch_id_branches_id_fk" FOREIGN KEY ("branch_id") REFERENCES "public"."branches"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "metrics_snapshots" ADD CONSTRAINT "metrics_snapshots_class_group_id_class_groups_id_fk" FOREIGN KEY ("class_group_id") REFERENCES "public"."class_groups"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "activity_logs" ADD CONSTRAINT "activity_logs_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "activity_logs" ADD CONSTRAINT "activity_logs_institute_id_institutes_id_fk" FOREIGN KEY ("institute_id") REFERENCES "public"."institutes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_roles_fk" FOREIGN KEY ("roles_id") REFERENCES "public"."roles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_staff_profiles_fk" FOREIGN KEY ("staff_profiles_id") REFERENCES "public"."staff_profiles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_mentor_profiles_fk" FOREIGN KEY ("mentor_profiles_id") REFERENCES "public"."mentor_profiles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_student_profiles_fk" FOREIGN KEY ("student_profiles_id") REFERENCES "public"."student_profiles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_guardian_profiles_fk" FOREIGN KEY ("guardian_profiles_id") REFERENCES "public"."guardian_profiles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_institutes_fk" FOREIGN KEY ("institutes_id") REFERENCES "public"."institutes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_branches_fk" FOREIGN KEY ("branches_id") REFERENCES "public"."branches"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_batches_fk" FOREIGN KEY ("batches_id") REFERENCES "public"."batches"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_tracks_fk" FOREIGN KEY ("tracks_id") REFERENCES "public"."tracks"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_modules_fk" FOREIGN KEY ("modules_id") REFERENCES "public"."modules"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_class_groups_fk" FOREIGN KEY ("class_groups_id") REFERENCES "public"."class_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_subjects_fk" FOREIGN KEY ("subjects_id") REFERENCES "public"."subjects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_class_sessions_fk" FOREIGN KEY ("class_sessions_id") REFERENCES "public"."class_sessions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_enrollments_fk" FOREIGN KEY ("enrollments_id") REFERENCES "public"."enrollments"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_attendance_records_fk" FOREIGN KEY ("attendance_records_id") REFERENCES "public"."attendance_records"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_leave_requests_fk" FOREIGN KEY ("leave_requests_id") REFERENCES "public"."leave_requests"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_fee_structures_fk" FOREIGN KEY ("fee_structures_id") REFERENCES "public"."fee_structures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_fee_invoices_fk" FOREIGN KEY ("fee_invoices_id") REFERENCES "public"."fee_invoices"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_fee_payments_fk" FOREIGN KEY ("fee_payments_id") REFERENCES "public"."fee_payments"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_financial_aid_fk" FOREIGN KEY ("financial_aid_id") REFERENCES "public"."financial_aid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_announcements_fk" FOREIGN KEY ("announcements_id") REFERENCES "public"."announcements"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_events_fk" FOREIGN KEY ("events_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_notifications_fk" FOREIGN KEY ("notifications_id") REFERENCES "public"."notifications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_tickets_fk" FOREIGN KEY ("tickets_id") REFERENCES "public"."tickets"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_metrics_snapshots_fk" FOREIGN KEY ("metrics_snapshots_id") REFERENCES "public"."metrics_snapshots"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_activity_logs_fk" FOREIGN KEY ("activity_logs_id") REFERENCES "public"."activity_logs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "branding" ADD CONSTRAINT "branding_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "branding" ADD CONSTRAINT "branding_login_illustration_id_media_id_fk" FOREIGN KEY ("login_illustration_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "portal_settings_communication_channels" ADD CONSTRAINT "portal_settings_communication_channels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."portal_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "portal_settings_escalation_policy" ADD CONSTRAINT "portal_settings_escalation_policy_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."portal_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "portal_settings_default_widgets" ADD CONSTRAINT "portal_settings_default_widgets_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."portal_settings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_avatar_idx" ON "users" USING btree ("avatar_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE INDEX "users_rels_order_idx" ON "users_rels" USING btree ("order");
  CREATE INDEX "users_rels_parent_idx" ON "users_rels" USING btree ("parent_id");
  CREATE INDEX "users_rels_path_idx" ON "users_rels" USING btree ("path");
  CREATE INDEX "users_rels_roles_id_idx" ON "users_rels" USING btree ("roles_id");
  CREATE INDEX "users_rels_institutes_id_idx" ON "users_rels" USING btree ("institutes_id");
  CREATE INDEX "users_rels_branches_id_idx" ON "users_rels" USING btree ("branches_id");
  CREATE INDEX "users_rels_batches_id_idx" ON "users_rels" USING btree ("batches_id");
  CREATE UNIQUE INDEX "roles_slug_idx" ON "roles" USING btree ("slug");
  CREATE INDEX "roles_institute_idx" ON "roles" USING btree ("institute_id");
  CREATE INDEX "roles_updated_at_idx" ON "roles" USING btree ("updated_at");
  CREATE INDEX "roles_created_at_idx" ON "roles" USING btree ("created_at");
  CREATE INDEX "staff_profiles_documents_order_idx" ON "staff_profiles_documents" USING btree ("_order");
  CREATE INDEX "staff_profiles_documents_parent_id_idx" ON "staff_profiles_documents" USING btree ("_parent_id");
  CREATE INDEX "staff_profiles_documents_file_idx" ON "staff_profiles_documents" USING btree ("file_id");
  CREATE UNIQUE INDEX "staff_profiles_user_idx" ON "staff_profiles" USING btree ("user_id");
  CREATE INDEX "staff_profiles_institute_idx" ON "staff_profiles" USING btree ("institute_id");
  CREATE INDEX "staff_profiles_branch_idx" ON "staff_profiles" USING btree ("branch_id");
  CREATE INDEX "staff_profiles_updated_at_idx" ON "staff_profiles" USING btree ("updated_at");
  CREATE INDEX "staff_profiles_created_at_idx" ON "staff_profiles" USING btree ("created_at");
  CREATE INDEX "mentor_profiles_expertise_order_idx" ON "mentor_profiles_expertise" USING btree ("_order");
  CREATE INDEX "mentor_profiles_expertise_parent_id_idx" ON "mentor_profiles_expertise" USING btree ("_parent_id");
  CREATE INDEX "mentor_profiles_availability_preferred_modes_order_idx" ON "mentor_profiles_availability_preferred_modes" USING btree ("order");
  CREATE INDEX "mentor_profiles_availability_preferred_modes_parent_idx" ON "mentor_profiles_availability_preferred_modes" USING btree ("parent_id");
  CREATE UNIQUE INDEX "mentor_profiles_user_idx" ON "mentor_profiles" USING btree ("user_id");
  CREATE INDEX "mentor_profiles_primary_institute_idx" ON "mentor_profiles" USING btree ("primary_institute_id");
  CREATE INDEX "mentor_profiles_primary_branch_idx" ON "mentor_profiles" USING btree ("primary_branch_id");
  CREATE INDEX "mentor_profiles_updated_at_idx" ON "mentor_profiles" USING btree ("updated_at");
  CREATE INDEX "mentor_profiles_created_at_idx" ON "mentor_profiles" USING btree ("created_at");
  CREATE INDEX "student_profiles_emergency_contacts_order_idx" ON "student_profiles_emergency_contacts" USING btree ("_order");
  CREATE INDEX "student_profiles_emergency_contacts_parent_id_idx" ON "student_profiles_emergency_contacts" USING btree ("_parent_id");
  CREATE INDEX "student_profiles_documents_order_idx" ON "student_profiles_documents" USING btree ("_order");
  CREATE INDEX "student_profiles_documents_parent_id_idx" ON "student_profiles_documents" USING btree ("_parent_id");
  CREATE INDEX "student_profiles_documents_file_idx" ON "student_profiles_documents" USING btree ("file_id");
  CREATE UNIQUE INDEX "student_profiles_user_idx" ON "student_profiles" USING btree ("user_id");
  CREATE INDEX "student_profiles_institute_idx" ON "student_profiles" USING btree ("institute_id");
  CREATE INDEX "student_profiles_branch_idx" ON "student_profiles" USING btree ("branch_id");
  CREATE INDEX "student_profiles_batch_idx" ON "student_profiles" USING btree ("batch_id");
  CREATE INDEX "student_profiles_updated_at_idx" ON "student_profiles" USING btree ("updated_at");
  CREATE INDEX "student_profiles_created_at_idx" ON "student_profiles" USING btree ("created_at");
  CREATE UNIQUE INDEX "guardian_profiles_user_idx" ON "guardian_profiles" USING btree ("user_id");
  CREATE INDEX "guardian_profiles_updated_at_idx" ON "guardian_profiles" USING btree ("updated_at");
  CREATE INDEX "guardian_profiles_created_at_idx" ON "guardian_profiles" USING btree ("created_at");
  CREATE INDEX "guardian_profiles_rels_order_idx" ON "guardian_profiles_rels" USING btree ("order");
  CREATE INDEX "guardian_profiles_rels_parent_idx" ON "guardian_profiles_rels" USING btree ("parent_id");
  CREATE INDEX "guardian_profiles_rels_path_idx" ON "guardian_profiles_rels" USING btree ("path");
  CREATE INDEX "guardian_profiles_rels_student_profiles_id_idx" ON "guardian_profiles_rels" USING btree ("student_profiles_id");
  CREATE INDEX "institutes_policies_order_idx" ON "institutes_policies" USING btree ("_order");
  CREATE INDEX "institutes_policies_parent_id_idx" ON "institutes_policies" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "institutes_code_idx" ON "institutes" USING btree ("code");
  CREATE INDEX "institutes_branding_branding_logo_idx" ON "institutes" USING btree ("branding_logo_id");
  CREATE INDEX "institutes_updated_at_idx" ON "institutes" USING btree ("updated_at");
  CREATE INDEX "institutes_created_at_idx" ON "institutes" USING btree ("created_at");
  CREATE INDEX "branches_notes_order_idx" ON "branches_notes" USING btree ("_order");
  CREATE INDEX "branches_notes_parent_id_idx" ON "branches_notes" USING btree ("_parent_id");
  CREATE INDEX "branches_institute_idx" ON "branches" USING btree ("institute_id");
  CREATE INDEX "branches_updated_at_idx" ON "branches" USING btree ("updated_at");
  CREATE INDEX "branches_created_at_idx" ON "branches" USING btree ("created_at");
  CREATE INDEX "batches_institute_idx" ON "batches" USING btree ("institute_id");
  CREATE INDEX "batches_updated_at_idx" ON "batches" USING btree ("updated_at");
  CREATE INDEX "batches_created_at_idx" ON "batches" USING btree ("created_at");
  CREATE INDEX "tracks_outcomes_order_idx" ON "tracks_outcomes" USING btree ("_order");
  CREATE INDEX "tracks_outcomes_parent_id_idx" ON "tracks_outcomes" USING btree ("_parent_id");
  CREATE INDEX "tracks_resources_order_idx" ON "tracks_resources" USING btree ("_order");
  CREATE INDEX "tracks_resources_parent_id_idx" ON "tracks_resources" USING btree ("_parent_id");
  CREATE INDEX "tracks_institute_idx" ON "tracks" USING btree ("institute_id");
  CREATE INDEX "tracks_updated_at_idx" ON "tracks" USING btree ("updated_at");
  CREATE INDEX "tracks_created_at_idx" ON "tracks" USING btree ("created_at");
  CREATE INDEX "modules_objectives_order_idx" ON "modules_objectives" USING btree ("_order");
  CREATE INDEX "modules_objectives_parent_id_idx" ON "modules_objectives" USING btree ("_parent_id");
  CREATE INDEX "modules_deliverables_order_idx" ON "modules_deliverables" USING btree ("_order");
  CREATE INDEX "modules_deliverables_parent_id_idx" ON "modules_deliverables" USING btree ("_parent_id");
  CREATE INDEX "modules_resources_order_idx" ON "modules_resources" USING btree ("_order");
  CREATE INDEX "modules_resources_parent_id_idx" ON "modules_resources" USING btree ("_parent_id");
  CREATE INDEX "modules_track_idx" ON "modules" USING btree ("track_id");
  CREATE INDEX "modules_updated_at_idx" ON "modules" USING btree ("updated_at");
  CREATE INDEX "modules_created_at_idx" ON "modules" USING btree ("created_at");
  CREATE INDEX "class_groups_schedule_order_idx" ON "class_groups_schedule" USING btree ("_order");
  CREATE INDEX "class_groups_schedule_parent_id_idx" ON "class_groups_schedule" USING btree ("_parent_id");
  CREATE INDEX "class_groups_track_idx" ON "class_groups" USING btree ("track_id");
  CREATE INDEX "class_groups_batch_idx" ON "class_groups" USING btree ("batch_id");
  CREATE INDEX "class_groups_branch_idx" ON "class_groups" USING btree ("branch_id");
  CREATE INDEX "class_groups_updated_at_idx" ON "class_groups" USING btree ("updated_at");
  CREATE INDEX "class_groups_created_at_idx" ON "class_groups" USING btree ("created_at");
  CREATE INDEX "class_groups_rels_order_idx" ON "class_groups_rels" USING btree ("order");
  CREATE INDEX "class_groups_rels_parent_idx" ON "class_groups_rels" USING btree ("parent_id");
  CREATE INDEX "class_groups_rels_path_idx" ON "class_groups_rels" USING btree ("path");
  CREATE INDEX "class_groups_rels_mentor_profiles_id_idx" ON "class_groups_rels" USING btree ("mentor_profiles_id");
  CREATE INDEX "class_groups_rels_student_profiles_id_idx" ON "class_groups_rels" USING btree ("student_profiles_id");
  CREATE INDEX "subjects_resources_order_idx" ON "subjects_resources" USING btree ("_order");
  CREATE INDEX "subjects_resources_parent_id_idx" ON "subjects_resources" USING btree ("_parent_id");
  CREATE INDEX "subjects_track_idx" ON "subjects" USING btree ("track_id");
  CREATE INDEX "subjects_updated_at_idx" ON "subjects" USING btree ("updated_at");
  CREATE INDEX "subjects_created_at_idx" ON "subjects" USING btree ("created_at");
  CREATE INDEX "subjects_rels_order_idx" ON "subjects_rels" USING btree ("order");
  CREATE INDEX "subjects_rels_parent_idx" ON "subjects_rels" USING btree ("parent_id");
  CREATE INDEX "subjects_rels_path_idx" ON "subjects_rels" USING btree ("path");
  CREATE INDEX "subjects_rels_modules_id_idx" ON "subjects_rels" USING btree ("modules_id");
  CREATE INDEX "subjects_rels_mentor_profiles_id_idx" ON "subjects_rels" USING btree ("mentor_profiles_id");
  CREATE INDEX "class_sessions_class_group_idx" ON "class_sessions" USING btree ("class_group_id");
  CREATE INDEX "class_sessions_module_idx" ON "class_sessions" USING btree ("module_id");
  CREATE INDEX "class_sessions_subject_idx" ON "class_sessions" USING btree ("subject_id");
  CREATE INDEX "class_sessions_mentor_idx" ON "class_sessions" USING btree ("mentor_id");
  CREATE INDEX "class_sessions_updated_at_idx" ON "class_sessions" USING btree ("updated_at");
  CREATE INDEX "class_sessions_created_at_idx" ON "class_sessions" USING btree ("created_at");
  CREATE UNIQUE INDEX "enrollments_enrollment_number_idx" ON "enrollments" USING btree ("enrollment_number");
  CREATE INDEX "enrollments_student_idx" ON "enrollments" USING btree ("student_id");
  CREATE INDEX "enrollments_batch_idx" ON "enrollments" USING btree ("batch_id");
  CREATE INDEX "enrollments_track_idx" ON "enrollments" USING btree ("track_id");
  CREATE INDEX "enrollments_class_group_idx" ON "enrollments" USING btree ("class_group_id");
  CREATE INDEX "enrollments_updated_at_idx" ON "enrollments" USING btree ("updated_at");
  CREATE INDEX "enrollments_created_at_idx" ON "enrollments" USING btree ("created_at");
  CREATE INDEX "attendance_records_flags_order_idx" ON "attendance_records_flags" USING btree ("_order");
  CREATE INDEX "attendance_records_flags_parent_id_idx" ON "attendance_records_flags" USING btree ("_parent_id");
  CREATE INDEX "attendance_records_class_session_idx" ON "attendance_records" USING btree ("class_session_id");
  CREATE INDEX "attendance_records_student_idx" ON "attendance_records" USING btree ("student_id");
  CREATE INDEX "attendance_records_mentor_idx" ON "attendance_records" USING btree ("mentor_id");
  CREATE INDEX "attendance_records_updated_at_idx" ON "attendance_records" USING btree ("updated_at");
  CREATE INDEX "attendance_records_created_at_idx" ON "attendance_records" USING btree ("created_at");
  CREATE INDEX "leave_requests_approvals_order_idx" ON "leave_requests_approvals" USING btree ("_order");
  CREATE INDEX "leave_requests_approvals_parent_id_idx" ON "leave_requests_approvals" USING btree ("_parent_id");
  CREATE INDEX "leave_requests_approvals_reviewer_idx" ON "leave_requests_approvals" USING btree ("reviewer_id");
  CREATE INDEX "leave_requests_attachments_order_idx" ON "leave_requests_attachments" USING btree ("_order");
  CREATE INDEX "leave_requests_attachments_parent_id_idx" ON "leave_requests_attachments" USING btree ("_parent_id");
  CREATE INDEX "leave_requests_attachments_file_idx" ON "leave_requests_attachments" USING btree ("file_id");
  CREATE INDEX "leave_requests_student_idx" ON "leave_requests" USING btree ("student_id");
  CREATE INDEX "leave_requests_mentor_idx" ON "leave_requests" USING btree ("mentor_id");
  CREATE INDEX "leave_requests_staff_idx" ON "leave_requests" USING btree ("staff_id");
  CREATE INDEX "leave_requests_updated_at_idx" ON "leave_requests" USING btree ("updated_at");
  CREATE INDEX "leave_requests_created_at_idx" ON "leave_requests" USING btree ("created_at");
  CREATE INDEX "fee_structures_components_order_idx" ON "fee_structures_components" USING btree ("_order");
  CREATE INDEX "fee_structures_components_parent_id_idx" ON "fee_structures_components" USING btree ("_parent_id");
  CREATE INDEX "fee_structures_institute_idx" ON "fee_structures" USING btree ("institute_id");
  CREATE INDEX "fee_structures_batch_idx" ON "fee_structures" USING btree ("batch_id");
  CREATE INDEX "fee_structures_track_idx" ON "fee_structures" USING btree ("track_id");
  CREATE INDEX "fee_structures_updated_at_idx" ON "fee_structures" USING btree ("updated_at");
  CREATE INDEX "fee_structures_created_at_idx" ON "fee_structures" USING btree ("created_at");
  CREATE INDEX "fee_invoices_line_items_order_idx" ON "fee_invoices_line_items" USING btree ("_order");
  CREATE INDEX "fee_invoices_line_items_parent_id_idx" ON "fee_invoices_line_items" USING btree ("_parent_id");
  CREATE INDEX "fee_invoices_discounts_order_idx" ON "fee_invoices_discounts" USING btree ("_order");
  CREATE INDEX "fee_invoices_discounts_parent_id_idx" ON "fee_invoices_discounts" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "fee_invoices_invoice_number_idx" ON "fee_invoices" USING btree ("invoice_number");
  CREATE INDEX "fee_invoices_student_idx" ON "fee_invoices" USING btree ("student_id");
  CREATE INDEX "fee_invoices_enrollment_idx" ON "fee_invoices" USING btree ("enrollment_id");
  CREATE INDEX "fee_invoices_fee_structure_idx" ON "fee_invoices" USING btree ("fee_structure_id");
  CREATE INDEX "fee_invoices_updated_at_idx" ON "fee_invoices" USING btree ("updated_at");
  CREATE INDEX "fee_invoices_created_at_idx" ON "fee_invoices" USING btree ("created_at");
  CREATE INDEX "fee_payments_attachments_order_idx" ON "fee_payments_attachments" USING btree ("_order");
  CREATE INDEX "fee_payments_attachments_parent_id_idx" ON "fee_payments_attachments" USING btree ("_parent_id");
  CREATE INDEX "fee_payments_attachments_file_idx" ON "fee_payments_attachments" USING btree ("file_id");
  CREATE UNIQUE INDEX "fee_payments_receipt_number_idx" ON "fee_payments" USING btree ("receipt_number");
  CREATE INDEX "fee_payments_invoice_idx" ON "fee_payments" USING btree ("invoice_id");
  CREATE INDEX "fee_payments_received_by_idx" ON "fee_payments" USING btree ("received_by_id");
  CREATE INDEX "fee_payments_updated_at_idx" ON "fee_payments" USING btree ("updated_at");
  CREATE INDEX "fee_payments_created_at_idx" ON "fee_payments" USING btree ("created_at");
  CREATE INDEX "financial_aid_student_idx" ON "financial_aid" USING btree ("student_id");
  CREATE INDEX "financial_aid_batch_idx" ON "financial_aid" USING btree ("batch_id");
  CREATE INDEX "financial_aid_updated_at_idx" ON "financial_aid" USING btree ("updated_at");
  CREATE INDEX "financial_aid_created_at_idx" ON "financial_aid" USING btree ("created_at");
  CREATE INDEX "announcements_channels_order_idx" ON "announcements_channels" USING btree ("order");
  CREATE INDEX "announcements_channels_parent_idx" ON "announcements_channels" USING btree ("parent_id");
  CREATE INDEX "announcements_attachments_order_idx" ON "announcements_attachments" USING btree ("_order");
  CREATE INDEX "announcements_attachments_parent_id_idx" ON "announcements_attachments" USING btree ("_parent_id");
  CREATE INDEX "announcements_attachments_file_idx" ON "announcements_attachments" USING btree ("file_id");
  CREATE INDEX "announcements_institute_idx" ON "announcements" USING btree ("institute_id");
  CREATE INDEX "announcements_updated_at_idx" ON "announcements" USING btree ("updated_at");
  CREATE INDEX "announcements_created_at_idx" ON "announcements" USING btree ("created_at");
  CREATE INDEX "announcements_rels_order_idx" ON "announcements_rels" USING btree ("order");
  CREATE INDEX "announcements_rels_parent_idx" ON "announcements_rels" USING btree ("parent_id");
  CREATE INDEX "announcements_rels_path_idx" ON "announcements_rels" USING btree ("path");
  CREATE INDEX "announcements_rels_branches_id_idx" ON "announcements_rels" USING btree ("branches_id");
  CREATE INDEX "announcements_rels_class_groups_id_idx" ON "announcements_rels" USING btree ("class_groups_id");
  CREATE INDEX "announcements_rels_roles_id_idx" ON "announcements_rels" USING btree ("roles_id");
  CREATE INDEX "events_institute_idx" ON "events" USING btree ("institute_id");
  CREATE INDEX "events_updated_at_idx" ON "events" USING btree ("updated_at");
  CREATE INDEX "events_created_at_idx" ON "events" USING btree ("created_at");
  CREATE INDEX "events_rels_order_idx" ON "events_rels" USING btree ("order");
  CREATE INDEX "events_rels_parent_idx" ON "events_rels" USING btree ("parent_id");
  CREATE INDEX "events_rels_path_idx" ON "events_rels" USING btree ("path");
  CREATE INDEX "events_rels_branches_id_idx" ON "events_rels" USING btree ("branches_id");
  CREATE INDEX "events_rels_class_groups_id_idx" ON "events_rels" USING btree ("class_groups_id");
  CREATE INDEX "events_rels_roles_id_idx" ON "events_rels" USING btree ("roles_id");
  CREATE INDEX "notifications_channels_order_idx" ON "notifications_channels" USING btree ("order");
  CREATE INDEX "notifications_channels_parent_idx" ON "notifications_channels" USING btree ("parent_id");
  CREATE INDEX "notifications_announcement_idx" ON "notifications" USING btree ("announcement_id");
  CREATE INDEX "notifications_event_idx" ON "notifications" USING btree ("event_id");
  CREATE INDEX "notifications_updated_at_idx" ON "notifications" USING btree ("updated_at");
  CREATE INDEX "notifications_created_at_idx" ON "notifications" USING btree ("created_at");
  CREATE INDEX "notifications_rels_order_idx" ON "notifications_rels" USING btree ("order");
  CREATE INDEX "notifications_rels_parent_idx" ON "notifications_rels" USING btree ("parent_id");
  CREATE INDEX "notifications_rels_path_idx" ON "notifications_rels" USING btree ("path");
  CREATE INDEX "notifications_rels_users_id_idx" ON "notifications_rels" USING btree ("users_id");
  CREATE INDEX "tickets_comments_order_idx" ON "tickets_comments" USING btree ("_order");
  CREATE INDEX "tickets_comments_parent_id_idx" ON "tickets_comments" USING btree ("_parent_id");
  CREATE INDEX "tickets_comments_author_idx" ON "tickets_comments" USING btree ("author_id");
  CREATE INDEX "tickets_attachments_order_idx" ON "tickets_attachments" USING btree ("_order");
  CREATE INDEX "tickets_attachments_parent_id_idx" ON "tickets_attachments" USING btree ("_parent_id");
  CREATE INDEX "tickets_attachments_file_idx" ON "tickets_attachments" USING btree ("file_id");
  CREATE INDEX "tickets_requester_requester_user_idx" ON "tickets" USING btree ("requester_user_id");
  CREATE INDEX "tickets_requester_requester_guardian_idx" ON "tickets" USING btree ("requester_guardian_id");
  CREATE INDEX "tickets_requester_requester_student_idx" ON "tickets" USING btree ("requester_student_id");
  CREATE INDEX "tickets_assigned_to_idx" ON "tickets" USING btree ("assigned_to_id");
  CREATE INDEX "tickets_updated_at_idx" ON "tickets" USING btree ("updated_at");
  CREATE INDEX "tickets_created_at_idx" ON "tickets" USING btree ("created_at");
  CREATE INDEX "metrics_snapshots_institute_idx" ON "metrics_snapshots" USING btree ("institute_id");
  CREATE INDEX "metrics_snapshots_branch_idx" ON "metrics_snapshots" USING btree ("branch_id");
  CREATE INDEX "metrics_snapshots_class_group_idx" ON "metrics_snapshots" USING btree ("class_group_id");
  CREATE INDEX "metrics_snapshots_updated_at_idx" ON "metrics_snapshots" USING btree ("updated_at");
  CREATE INDEX "metrics_snapshots_created_at_idx" ON "metrics_snapshots" USING btree ("created_at");
  CREATE INDEX "activity_logs_actor_idx" ON "activity_logs" USING btree ("actor_id");
  CREATE INDEX "activity_logs_institute_idx" ON "activity_logs" USING btree ("institute_id");
  CREATE INDEX "activity_logs_updated_at_idx" ON "activity_logs" USING btree ("updated_at");
  CREATE INDEX "activity_logs_created_at_idx" ON "activity_logs" USING btree ("created_at");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_thumbnail_sizes_thumbnail_filename_idx" ON "media" USING btree ("sizes_thumbnail_filename");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_roles_id_idx" ON "payload_locked_documents_rels" USING btree ("roles_id");
  CREATE INDEX "payload_locked_documents_rels_staff_profiles_id_idx" ON "payload_locked_documents_rels" USING btree ("staff_profiles_id");
  CREATE INDEX "payload_locked_documents_rels_mentor_profiles_id_idx" ON "payload_locked_documents_rels" USING btree ("mentor_profiles_id");
  CREATE INDEX "payload_locked_documents_rels_student_profiles_id_idx" ON "payload_locked_documents_rels" USING btree ("student_profiles_id");
  CREATE INDEX "payload_locked_documents_rels_guardian_profiles_id_idx" ON "payload_locked_documents_rels" USING btree ("guardian_profiles_id");
  CREATE INDEX "payload_locked_documents_rels_institutes_id_idx" ON "payload_locked_documents_rels" USING btree ("institutes_id");
  CREATE INDEX "payload_locked_documents_rels_branches_id_idx" ON "payload_locked_documents_rels" USING btree ("branches_id");
  CREATE INDEX "payload_locked_documents_rels_batches_id_idx" ON "payload_locked_documents_rels" USING btree ("batches_id");
  CREATE INDEX "payload_locked_documents_rels_tracks_id_idx" ON "payload_locked_documents_rels" USING btree ("tracks_id");
  CREATE INDEX "payload_locked_documents_rels_modules_id_idx" ON "payload_locked_documents_rels" USING btree ("modules_id");
  CREATE INDEX "payload_locked_documents_rels_class_groups_id_idx" ON "payload_locked_documents_rels" USING btree ("class_groups_id");
  CREATE INDEX "payload_locked_documents_rels_subjects_id_idx" ON "payload_locked_documents_rels" USING btree ("subjects_id");
  CREATE INDEX "payload_locked_documents_rels_class_sessions_id_idx" ON "payload_locked_documents_rels" USING btree ("class_sessions_id");
  CREATE INDEX "payload_locked_documents_rels_enrollments_id_idx" ON "payload_locked_documents_rels" USING btree ("enrollments_id");
  CREATE INDEX "payload_locked_documents_rels_attendance_records_id_idx" ON "payload_locked_documents_rels" USING btree ("attendance_records_id");
  CREATE INDEX "payload_locked_documents_rels_leave_requests_id_idx" ON "payload_locked_documents_rels" USING btree ("leave_requests_id");
  CREATE INDEX "payload_locked_documents_rels_fee_structures_id_idx" ON "payload_locked_documents_rels" USING btree ("fee_structures_id");
  CREATE INDEX "payload_locked_documents_rels_fee_invoices_id_idx" ON "payload_locked_documents_rels" USING btree ("fee_invoices_id");
  CREATE INDEX "payload_locked_documents_rels_fee_payments_id_idx" ON "payload_locked_documents_rels" USING btree ("fee_payments_id");
  CREATE INDEX "payload_locked_documents_rels_financial_aid_id_idx" ON "payload_locked_documents_rels" USING btree ("financial_aid_id");
  CREATE INDEX "payload_locked_documents_rels_announcements_id_idx" ON "payload_locked_documents_rels" USING btree ("announcements_id");
  CREATE INDEX "payload_locked_documents_rels_events_id_idx" ON "payload_locked_documents_rels" USING btree ("events_id");
  CREATE INDEX "payload_locked_documents_rels_notifications_id_idx" ON "payload_locked_documents_rels" USING btree ("notifications_id");
  CREATE INDEX "payload_locked_documents_rels_tickets_id_idx" ON "payload_locked_documents_rels" USING btree ("tickets_id");
  CREATE INDEX "payload_locked_documents_rels_metrics_snapshots_id_idx" ON "payload_locked_documents_rels" USING btree ("metrics_snapshots_id");
  CREATE INDEX "payload_locked_documents_rels_activity_logs_id_idx" ON "payload_locked_documents_rels" USING btree ("activity_logs_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "branding_logo_idx" ON "branding" USING btree ("logo_id");
  CREATE INDEX "branding_login_illustration_idx" ON "branding" USING btree ("login_illustration_id");
  CREATE INDEX "portal_settings_communication_channels_order_idx" ON "portal_settings_communication_channels" USING btree ("order");
  CREATE INDEX "portal_settings_communication_channels_parent_idx" ON "portal_settings_communication_channels" USING btree ("parent_id");
  CREATE INDEX "portal_settings_escalation_policy_order_idx" ON "portal_settings_escalation_policy" USING btree ("_order");
  CREATE INDEX "portal_settings_escalation_policy_parent_id_idx" ON "portal_settings_escalation_policy" USING btree ("_parent_id");
  CREATE INDEX "portal_settings_default_widgets_order_idx" ON "portal_settings_default_widgets" USING btree ("order");
  CREATE INDEX "portal_settings_default_widgets_parent_idx" ON "portal_settings_default_widgets" USING btree ("parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "users_rels" CASCADE;
  DROP TABLE "roles" CASCADE;
  DROP TABLE "staff_profiles_documents" CASCADE;
  DROP TABLE "staff_profiles" CASCADE;
  DROP TABLE "mentor_profiles_expertise" CASCADE;
  DROP TABLE "mentor_profiles_availability_preferred_modes" CASCADE;
  DROP TABLE "mentor_profiles" CASCADE;
  DROP TABLE "student_profiles_emergency_contacts" CASCADE;
  DROP TABLE "student_profiles_documents" CASCADE;
  DROP TABLE "student_profiles" CASCADE;
  DROP TABLE "guardian_profiles" CASCADE;
  DROP TABLE "guardian_profiles_rels" CASCADE;
  DROP TABLE "institutes_policies" CASCADE;
  DROP TABLE "institutes" CASCADE;
  DROP TABLE "branches_notes" CASCADE;
  DROP TABLE "branches" CASCADE;
  DROP TABLE "batches" CASCADE;
  DROP TABLE "tracks_outcomes" CASCADE;
  DROP TABLE "tracks_resources" CASCADE;
  DROP TABLE "tracks" CASCADE;
  DROP TABLE "modules_objectives" CASCADE;
  DROP TABLE "modules_deliverables" CASCADE;
  DROP TABLE "modules_resources" CASCADE;
  DROP TABLE "modules" CASCADE;
  DROP TABLE "class_groups_schedule" CASCADE;
  DROP TABLE "class_groups" CASCADE;
  DROP TABLE "class_groups_rels" CASCADE;
  DROP TABLE "subjects_resources" CASCADE;
  DROP TABLE "subjects" CASCADE;
  DROP TABLE "subjects_rels" CASCADE;
  DROP TABLE "class_sessions" CASCADE;
  DROP TABLE "enrollments" CASCADE;
  DROP TABLE "attendance_records_flags" CASCADE;
  DROP TABLE "attendance_records" CASCADE;
  DROP TABLE "leave_requests_approvals" CASCADE;
  DROP TABLE "leave_requests_attachments" CASCADE;
  DROP TABLE "leave_requests" CASCADE;
  DROP TABLE "fee_structures_components" CASCADE;
  DROP TABLE "fee_structures" CASCADE;
  DROP TABLE "fee_invoices_line_items" CASCADE;
  DROP TABLE "fee_invoices_discounts" CASCADE;
  DROP TABLE "fee_invoices" CASCADE;
  DROP TABLE "fee_payments_attachments" CASCADE;
  DROP TABLE "fee_payments" CASCADE;
  DROP TABLE "financial_aid" CASCADE;
  DROP TABLE "announcements_channels" CASCADE;
  DROP TABLE "announcements_attachments" CASCADE;
  DROP TABLE "announcements" CASCADE;
  DROP TABLE "announcements_rels" CASCADE;
  DROP TABLE "events" CASCADE;
  DROP TABLE "events_rels" CASCADE;
  DROP TABLE "notifications_channels" CASCADE;
  DROP TABLE "notifications" CASCADE;
  DROP TABLE "notifications_rels" CASCADE;
  DROP TABLE "tickets_comments" CASCADE;
  DROP TABLE "tickets_attachments" CASCADE;
  DROP TABLE "tickets" CASCADE;
  DROP TABLE "metrics_snapshots" CASCADE;
  DROP TABLE "activity_logs" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "branding" CASCADE;
  DROP TABLE "portal_settings_communication_channels" CASCADE;
  DROP TABLE "portal_settings_escalation_policy" CASCADE;
  DROP TABLE "portal_settings_default_widgets" CASCADE;
  DROP TABLE "portal_settings" CASCADE;
  DROP TYPE "public"."enum_users_system_role";
  DROP TYPE "public"."enum_mentor_profiles_availability_preferred_modes";
  DROP TYPE "public"."enum_student_profiles_status";
  DROP TYPE "public"."enum_institutes_timezone";
  DROP TYPE "public"."enum_branches_timezone";
  DROP TYPE "public"."enum_tracks_level";
  DROP TYPE "public"."enum_tracks_mode";
  DROP TYPE "public"."enum_class_groups_schedule_day_of_week";
  DROP TYPE "public"."enum_class_groups_mode";
  DROP TYPE "public"."enum_subjects_category";
  DROP TYPE "public"."enum_class_sessions_status";
  DROP TYPE "public"."enum_enrollments_status";
  DROP TYPE "public"."enum_enrollments_source";
  DROP TYPE "public"."enum_attendance_records_flags_type";
  DROP TYPE "public"."enum_attendance_records_status";
  DROP TYPE "public"."enum_leave_requests_approvals_status";
  DROP TYPE "public"."enum_leave_requests_requester_type";
  DROP TYPE "public"."enum_leave_requests_status";
  DROP TYPE "public"."enum_fee_structures_components_frequency";
  DROP TYPE "public"."enum_fee_structures_currency";
  DROP TYPE "public"."enum_fee_invoices_status";
  DROP TYPE "public"."enum_fee_payments_method";
  DROP TYPE "public"."enum_fee_payments_status";
  DROP TYPE "public"."enum_financial_aid_type";
  DROP TYPE "public"."enum_financial_aid_status";
  DROP TYPE "public"."enum_announcements_channels";
  DROP TYPE "public"."enum_announcements_priority";
  DROP TYPE "public"."enum_notifications_channels";
  DROP TYPE "public"."enum_notifications_status";
  DROP TYPE "public"."enum_tickets_priority";
  DROP TYPE "public"."enum_tickets_status";
  DROP TYPE "public"."enum_metrics_snapshots_type";
  DROP TYPE "public"."enum_activity_logs_module";
  DROP TYPE "public"."enum_portal_settings_communication_channels";
  DROP TYPE "public"."enum_portal_settings_escalation_policy_role";
  DROP TYPE "public"."enum_portal_settings_default_widgets";
  DROP TYPE "public"."enum_portal_settings_default_locale";`)
}
