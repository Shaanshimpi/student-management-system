# Custom Student Management Views — Multiphase Delivery Plan

The goal is to layer bespoke React-driven admin experiences on top of Payload CMS without altering the database schema or removing the default list/form interface. Each phase introduces a coherent set of views, wiring them into Payload’s admin shell via `admin.components.views` (root, collection overrides, or navigation links) while preserving the existing CRUD flows.

## Phase 0 — Foundation & Enablement

- **Design System Check**: Inventory available component primitives (e.g., `src/components/admin`) and establish reusable layout patterns (cards, tabs, filters, charts) to ensure visual consistency with Payload’s admin theme.
- **Routing & Mount Points**: Extend `src/components/views/` to register a root-level switcher that can load custom views without replacing Payload defaults. Confirm usage of `admin.components.afterNavLinks` for deep links into each collection.
- **Shared Utilities**:
  - Build a typed API client (REST/GraphQL) for high-volume read patterns (attendance, invoices, metrics).
  - Create context providers for filter state, date ranges, and institute/branch scoping.
  - Set up mock data fixtures to enable rapid UI prototyping before backend integration.
- **Feature Flags**: Introduce configuration toggles (env or Payload global) so operators can fall back to default tables during rollout.
- **Non-Destructive Promise**: Document the approach so teams know the default table + form remains available via a “Standard View” button on every custom screen.

## Phase 1 — Core Academic Experience

Focus on workflows with the highest daily touchpoints for academic teams.

1. **Student 360 View (`student-profiles`)**
   - Overview tab aggregating user profile, guardian contacts, status, documents.
   - Progress tab showing attendance streak, risk alerts, and latest class sessions.
   - Finance tab summarizing linked invoices, payments, and outstanding balance.
   - Implementation: dedicated route `/admin/views/students/:id` reachable from list row action.

2. **Class Session Calendar (`class-sessions`)**
   - Weekly/monthly agenda with drag-to-reschedule placeholder (write operations optional).
   - Color codes by status (`scheduled`, `completed`, etc.) and tooltips for module/mentor.
   - Deep link to take attendance or open recording link.

3. **Class Group Schedule Board (`class-groups`)**
   - Split layout: left filter rail (track, batch, mentor); right grid of schedule cards.
   - Compute utilization metrics (capacity vs enrolled) client-side via joins.
   - Quick action buttons to message cohort or open Student 360 filtered by group.

4. **Supporting Enhancements**
   - Shared attendance summary widget (reusable for students and sessions).
   - Reusable date-range picker + timezone awareness component.

Deliverables: net-new React pages mounted via custom navigation links, plus documentation for how to access default table (e.g., “Open Standard View” button).

## Phase 2 — Operational Control Tower

Address operations staff needs for tracking enrollments, attendance exceptions, and leave workflows.

1. **Enrollment Pipeline (`enrollments`)**
   - Kanban columns per status; cards displaying batch, track, source, counselor notes.
   - Bulk actions for assignment, status transition, and reminder emails.

2. **Attendance Heatmap (`attendance-records`)**
   - Calendar heatmap per class group; toggle to student detail grid.
   - Flag indicators for follow-ups; export absent list for a given day.

3. **Leave Request Workflow (`leave-requests`)**
   - Board view by status with SLA countdown chips.
   - Drawer panel for approval history, attachments, and quick approve/deny controls.

4. **Mentor Roster (`mentor-profiles`)**
   - Card grid summarizing expertise tags, weekly hours commitment, next sessions.
   - Filter by institute/branch/mode; highlight over-allocated mentors.

Cross-cutting tasks:
   - Notification system for SLA breaches (leveraging existing `notifications` collection).
   - Persisted filter presets per user (stored in Payload global or local storage).

## Phase 3 — Finance Insight Dashboards

Create finance-friendly visualizations while keeping the underlying tables untouched.

1. **Invoice Ledger (`fee-invoices`)**
   - Aging buckets view with charts; ability to drill into invoice detail side panel.
   - Integrate payment timeline and outstanding balance widget.

2. **Fee Plan Composer (`fee-structures`)**
   - Editor that renders array components as cards with inline edit controls.
   - Simulate invoice preview using existing schema (no DB change).

3. **Finance Snapshot Panel**
   - Aggregated metrics (total billed, collected, overdue) via custom GraphQL queries.
   - Export to CSV/PDF for monthly reporting.

Support:
   - Shared currency formatting helpers.
   - Permission checks so only finance roles access advanced dashboards.

## Phase 4 — Engagement & Analytics Intelligence

Enhance visibility into communications, support tickets, and analytics payloads.

1. **Announcement Studio (`announcements`)**
   - Split-screen editor with live previews (email, push, in-app).
   - Audience reach estimate computed from relationship counts.
   - Scheduling timeline with conflict detection (duplicate high-priority overlaps).

2. **Event Planner (`events`)**
   - Calendar/list hybrid showing RSVP stats, waitlist, and integration hooks.
   - Quick actions for reminder notifications and attendance exports.

3. **Notification Run Log (`notifications`)**
   - Channel-wise delivery stats, retry controls, raw payload inspector.
   - Error grouping and filterable timeline.

4. **Support Desk (`tickets`)**
   - Kanban board with SLA timers; conversation pane styled as threaded chat.
   - Merge ticket capability surfaced next to default view link.

5. **Metrics Explorer (`metrics-snapshots`) & Audit Stream (`activity-logs`)**
   - Visualize JSON payloads as charts/tiles, with time-series comparison.
   - Diff viewer for activity logs; bookmark important events for compliance.

## Phase 5 — Rollout, QA, and Adoption

- **Progressive Enablement**: Roll out views per institute/role using feature flags; collect feedback before defaulting navigation to the new screens.
- **QA Strategy**: Automated Cypress/Playwright scenarios per custom view; ensure standard Payload tables still open and execute CRUD.
- **Documentation & Training**: Update admin handbook with switching instructions and use cases. Record short Loom demos for each view set.
- **Observability**: Instrument front-end analytics (e.g., PostHog) to monitor usage and detect dead ends.
- **Backlog Grooming**: Maintain punch list of enhancements discovered during rollout, feeding back to earlier phases without blocking go-live.

---

**Key Principles**

- Keep **all existing Payload-admin tables and forms accessible** at all times; custom views complement, not replace, standard CRUD flows.
- Avoid schema changes; any derived data should be calculated client-side or via existing API endpoints.
- Build each view as an isolated React module that can be toggled on/off, easing maintenance and future upgrades to Payload.

