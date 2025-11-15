# Seed Files Analysis - Collections with Less Than 5 Records

## Overview
This document analyzes the seed files (`feed.ts`, `seed.ts`, `seed2.ts`) to identify collections that have fewer than 5 records.

## Collections Analysis

### From `feed.ts` (Comprehensive Seed File)

#### Collections with < 5 Records:

1. **leave-requests** - ~4 records
   - Created only when `i % 20 === 0` (every 20th student)
   - With 75 students: 75/20 = ~4 records
   - **Status**: NEEDS MORE RECORDS

2. **roles** - 4 records
   - Lead Mentor (1)
   - Admissions Counselor (1)
   - Student Support Specialist (1)
   - Academic Coordinator (1)
   - **Status**: MAY NEED MORE (currently 4, at threshold)

#### Collections with 5+ Records:

- **enrollments**: ~75 records (one per studentProfile)
- **attendance-records**: ~75 records (one per enrollment, conditional on classSession)
- **events**: 9 records (3 per institute × 3 institutes)
- **announcements**: 9 records (3 per institute × 3 institutes)
- **notifications**: 9 records (3 per institute × 3 institutes)
- **tickets**: 12 records (4 per institute × 3 institutes)
- **financial-aid**: ~8 records (created when `i % 10 === 0`)
- **activity-logs**: ~15 records (created when `i % 5 === 0`)
- **metrics-snapshots**: Multiple (4 per classGroup × number of classGroups)
- **fee-invoices**: ~75 records (one per enrollment)
- **fee-payments**: ~25 records (created when paidAmount > 0)
- **fee-structures**: Multiple (one per track/batch combination)

### From `seed.ts` and `seed2.ts` (Minimal Seed Files)

These files create only **1 record per collection**, so all collections have < 5 records:
- enrollments: 1
- attendance-records: 1
- events: 1
- announcements: 1
- notifications: 1
- tickets: 1
- leave-requests: 1
- financial-aid: 1
- activity-logs: 1
- metrics-snapshots: 1

**Note**: These are minimal seed files for basic testing, not comprehensive data.

## Collections Mentioned by User

### Student Enrollments
- **Current count in `feed.ts`**: ~75 records ✅ (has 5+ records)
- **Status**: OK, but could add more for better testing

### Events Attendance
- **Issue**: No separate "event-attendance" collection found in the codebase
- **Current**: Events have RSVP settings but no attendance tracking collection
- **Events collection**: 9 records in `feed.ts` ✅ (has 5+ records)
- **Status**: May need to create event-attendance collection or add attendance tracking to events

## Recommendations

### Priority 1: Collections with < 5 Records ✅ FIXED

1. **leave-requests** (feed.ts) ✅
   - **Previous**: ~4 records (created when `i % 20 === 0`)
   - **Updated**: Changed to `i % 8 === 0` → ~9-10 records
   - **Changes Made**: 
     - Reduced condition from every 20th student to every 8th student
     - Added variety in leave reasons and statuses (pending, approved, rejected)
     - Added more realistic leave request data

2. **roles** (feed.ts) ✅
   - **Previous**: 4 records (at threshold)
   - **Updated**: Added 2 more roles → 6 records total
   - **New Roles Added**:
     - Finance Manager
     - Placement Officer

### Priority 2: Collections That Could Use More Records

1. **enrollments** (feed.ts)
   - Current: ~75 records
   - Status: OK, but could add more for comprehensive testing

2. **events** (feed.ts)
   - Current: 9 records
   - Status: OK, but could add more event types

3. **attendance-records** (feed.ts)
   - Current: ~75 records
   - Status: OK, but could add more for different class sessions

### Priority 3: Missing Collections

1. **Event Attendance/RSVP Tracking**
   - No separate collection exists for tracking who attended events
   - Events have RSVP settings but no actual attendance records
   - **Recommendation**: Consider creating an `event-attendances` or `event-rsvps` collection

## Summary

**Collections with < 5 records in `feed.ts` (BEFORE FIXES):**
1. ✅ **leave-requests**: ~4 records → **FIXED**: Now ~9-10 records
2. ⚠️ **roles**: 4 records → **FIXED**: Now 6 records

**Collections with < 5 records in `feed.ts` (AFTER FIXES):**
- ✅ All collections now have 5+ records

**Note**: The minimal seed files (`seed.ts`, `seed2.ts`) only create 1 record per collection, which is expected for basic testing scenarios.

## Changes Made

### Updated `feed.ts`:

1. **leave-requests collection**:
   - Changed condition from `i % 20 === 0` to `i % 8 === 0`
   - This increases records from ~4 to ~9-10 (75 students / 8)
   - Added variety in leave reasons and statuses
   - Added support for rejected status

2. **roles collection**:
   - Added "Finance Manager" role
   - Added "Placement Officer" role
   - Total roles increased from 4 to 6

