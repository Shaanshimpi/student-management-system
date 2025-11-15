# Student Management Collections — Admin View Assessment

This assessment covers every payload collection that participates in the student-management domain of the ERP. For each collection we note whether the default Payload list (table + form) is sufficient, or if operators would benefit from an alternate React view. When a custom view is recommended, a concept is sketched to guide implementation.

## Summary Table

| Collection | Domain Group | Table View Enough? | Notes / Custom View Need |
| --- | --- | --- | --- |
| `users` | People | ✅ | Column configuration already surfaces key attributes. |
| `roles` | People | ✅ | Simple reference data; table works well. |
| `staff-profiles` | People | ✅ | Limited fields; table plus sidebar notes sufficient. |
| `mentor-profiles` | People | ⚠️ | Needs roster-style overview of load, expertise, availability. |
| `student-profiles` | People | ❌ | Rich joins (enrollments, attendance, finance) demand 360° view. |
| `guardian-profiles` | People | ✅ | Table offers quick contact lookup. |
| `institutes` | Tenancy | ✅ | Tabs manageable within Payload editor. |
| `branches` | Tenancy | ⚠️ | Geospatial data & scheduling call for map-focused layout. |
| `batches` | Cohort Planning | ❌ | Cohort timelines, capacity, and joins benefit from timeline view. |
| `tracks` | Curriculum | ⚠️ | Curriculum hierarchy better communicated via tree/roadmap view. |
| `modules` | Curriculum | ✅ | Sequence data manageable in table (sortable). |
| `subjects` | Curriculum | ✅ | Table with filters works; relationships mostly reference. |
| `class-groups` | Curriculum | ❌ | Weekly schedules + mentor assignment need schedule board. |
| `class-sessions` | Curriculum | ❌ | Should be managed on a calendar / agenda grid. |
| `enrollments` | Operations | ❌ | Enrollment lifecycle best handled like a pipeline/board. |
| `attendance-records` | Operations | ❌ | High-volume log needs calendar/heatmap aggregation. |
| `leave-requests` | Operations | ❌ | Approval workflow suits Kanban by status and SLA clocks. |
| `fee-structures` | Finance | ⚠️ | Array-heavy pricing components easier in fee-plan composer. |
| `fee-invoices` | Finance | ❌ | Aging buckets, payment state tracking require ledger dashboard. |
| `fee-payments` | Finance | ✅ | Low-complexity ledger; filters/sorts adequate. |
| `financial-aid` | Finance | ✅ | Small dataset; table with status filters works. |
| `announcements` | Engagement | ❌ | Rich text & targeting filters need announcement preview sandbox. |
| `events` | Engagement | ❌ | Calendar with RSVP metrics preferable to table. |
| `notifications` | Engagement | ⚠️ | Delivery diagnostics benefit from run-log inspector view. |
| `tickets` | Engagement | ❌ | Support workflow fits ticket Kanban with activity pane. |
| `metrics-snapshots` | Analytics | ❌ | JSON payloads must render as charts/tiles. |
| `activity-logs` | Analytics | ⚠️ | Stream-style viewer with filters & diff view improves usability. |
| `media` | Assets | ✅ | Payload’s existing media gallery already optimized. |

Legend: ✅ = table sufficient, ⚠️ = table workable but custom view recommended for better UX, ❌ = table inadequate.

## Custom React View Concepts

- **Mentor Roster (`mentor-profiles`)**  
  - Grid of mentor cards with avatar, expertise chips, availability meters, upcoming sessions (from `classSessions` join), and contact actions.  
  - Filters: institute, branch, modality, expertise tags.  
  - Secondary panel showing utilization (assigned class groups vs preferred hours).

- **Student 360 (`student-profiles`)**  
  - Left rail: profile summary, contact info, guardian quick dial.  
  - Main tabs: Progress (recent `attendance-records`, `metrics-snapshots`), Finance (linked `fee-invoices`, balance chart), Cohorts (active enrollments and class schedule), Notes/Documents.  
  - Embed widgets for risk indicators (attendance %, overdue invoices).

- **Branch Atlas (`branches`)**  
  - Map view plotting branch `location` points with capacity/status badges.  
  - Detail drawer listing schedule highlights, contacts, active batches.  
  - Filters for institute, timezone, delivery mode.

- **Cohort Timeline (`batches`)**  
  - Horizontal timeline showing start/end, milestones (orientation, capstone).  
  - Capacity utilization chart (enrolled vs capacity) using `students` join.  
  - Quick links to associated fee structures and class groups.

- **Curriculum Roadmap (`tracks`)**  
  - Tree/accordion showing modules in order, subjects per module, outcomes.  
  - Inline stats: number of class groups running, mentor coverage gaps.  
  - Drag-and-drop to resequence modules (writes back to `sequence`).

- **Schedule Board (`class-groups`)**  
  - Weekly grid of `schedule` array entries per class group.  
  - Cards indicate mentor, location, capacity vs enrolled count.  
  - Actions to launch attendance, message cohort.

- **Session Calendar (`class-sessions`)**  
  - Month/week agenda view combining date, time, mentor, module.  
  - Color-code by status; quick actions for mark complete / cancel.  
  - Inline attendance summary (present vs absent) for completed sessions.

- **Enrollment Pipeline (`enrollments`)**  
  - Kanban columns by status (Pending → Active → Completed → Dropped).  
  - Card badges for batch, track, source, outstanding documents.  
  - Bulk actions for status updates and assignment to counselors.

- **Attendance Heatmap (`attendance-records`)**  
  - Calendar heatmap per class group or student; toggle daily/weekly.  
  - Table fallback for raw log, but default view emphasizes trends.  
  - Alert chips when flags contain follow-up/escalated items.

- **Leave Workflow (`leave-requests`)**  
  - Kanban by status with SLA timers until approval deadlines.  
  - Drawer view showing approval history, attachments, linked profiles.  
  - Bulk approve/deny actions; filtering by requester type.

- **Fee Plan Composer (`fee-structures`)**  
  - Inspector layout listing components in card stack with totals, tax preview.  
  - Simulated invoice preview for a sample enrollment.  
  - Change audit timeline for finance transparency.

- **Invoice Ledger (`fee-invoices`)**  
  - Aging buckets (0-30, 31-60, 61-90, 90+) with stacked bars.  
  - Card detail showing payments, discounts, outstanding balance.  
  - Quick filters: status, batch, counselor, due date range.

- **Announcement Studio (`announcements`)**  
  - Editor pane with rich text preview, channel-specific previews (email/mobile).  
  - Audience filter chips and reach estimate (counts from relationships).  
  - Scheduling timeline with conflict warnings (overlapping high-priority notices).

- **Event Planner (`events`)**  
  - Calendar + list hybrid showing upcoming/colliding events.  
  - RSVP analytics (registered vs capacity, response trends).  
  - Integration buttons for calendar sync, send reminders.

- **Notification Run Log (`notifications`)**  
  - Timeline of notification runs, per-channel delivery stats, retry controls.  
  - Inspector showing raw payload JSON and error messages.  
  - Filters for campaign, channel, status.

- **Support Desk (`tickets`)**  
  - Kanban board by status with SLA badges and priority color-coding.  
  - Conversation pane showing comments chronologically (chat style).  
  - Quick actions: assign to staff, escalate, merge, add internal note.

- **Metrics Explorer (`metrics-snapshots`)**  
  - Selector for metric type → renders charts/tiles from JSON schema.  
  - Trend lines over time, comparisons across institutes/class groups.  
  - Export controls to share charts as images/CSV.

- **Audit Stream (`activity-logs`)**  
  - Real-time log viewer with search, module filters, diff viewer for `details`.  
  - Grouping by target collection, bubble showing actor avatar.  
  - Option to pin important events for compliance reviews.

## Collections Fine With Table View

- `users`, `roles`, `staff-profiles`, `guardian-profiles`: primarily reference or low-volume entities where the current table + form experience remains efficient.  
- `institutes`, `modules`, `subjects`, `financial-aid`, `fee-payments`, `media`: forms are structured enough that Payload’s built-in views provide adequate usability, especially once default columns are tuned.

## Next Steps

1. Prioritize high-impact custom views (`student-profiles`, `class-sessions`, `fee-invoices`) for a first iteration.  
2. Leverage Payload’s `admin.components.views` extension points to mount React routes for the proposed experiences.  
3. Validate data needs (e.g., aggregated attendance metrics) and extend APIs or hooks where required for each custom view.

