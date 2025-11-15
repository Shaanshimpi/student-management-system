# Enrollment Data Seed File

## Overview
The `seed-enrollment-data.ts` file is a comprehensive seed script that creates enrollment-related data including attendance records, leave requests, fee structures, invoices, payments, and financial aid.

## Purpose
This script creates comprehensive data related to student enrollments:
1. **Class Sessions** - Additional class sessions for attendance tracking (8 weeks per class group)
2. **Attendance Records** - Attendance records for 5-8 sessions per student
3. **Leave Requests** - Leave requests for ~30% of students
4. **Fee Structures** - Fee structures for track-batch combinations
5. **Fee Invoices** - Fee invoices for all enrollments
6. **Fee Payments** - Payment records for invoices with partial/full payments
7. **Financial Aid** - Financial aid records for ~15% of students

## Usage

### Run the enrollment data seed directly:
```bash
cd ERP/codehub-management
$env:NODE_OPTIONS="--no-deprecation"; npx tsx scripts/seed-enrollment-data.ts
```

### Optional: Add to package.json
You can add this script to `package.json` for convenience:
```json
"seed:enrollment-data": "cross-env NODE_OPTIONS=--no-deprecation tsx scripts/seed-enrollment-data.ts"
```

Then run with:
```bash
npm run seed:enrollment-data
```

## Prerequisites
- Enrollments must exist (run `seed-enrollments.ts` first)
- Students, batches, tracks, and class groups should exist
- Mentor profiles and staff profiles should exist

## What it creates

### Class Sessions
- Creates 8 weeks of class sessions per class group
- Sessions are scheduled weekly from batch start date
- Alternates between 'Lab 1' and 'Virtual' locations
- Status set to 'completed' for past dates, 'scheduled' for future

### Attendance Records
- Creates attendance for 5-8 sessions per student
- Status distribution: mostly 'present', some 'late', 'absent', and 'excused'
- Includes remarks and flags for absent students
- Links to class sessions and mentor profiles

### Leave Requests
- Creates leave requests for ~30% of students
- Various leave reasons (medical, family emergency, personal work, etc.)
- Status distribution: mostly 'approved', some 'pending' and 'rejected'
- Includes approval workflow data

### Fee Structures
- Creates fee structures for track-batch combinations
- Includes tuition, materials, and registration fees
- Tax rate of 18% (GST)
- Unique codes per structure

### Fee Invoices
- Creates invoices for all enrollments (up to 80)
- Calculates totals with discounts and taxes
- Status: 'paid', 'partial', or 'pending'
- Links to fee structures and enrollments

### Fee Payments
- Creates payment records for invoices with payments
- Various payment methods (online, bank transfer, UPI, card, cash)
- Transaction references included
- Links to invoices and staff who received payment

### Financial Aid
- Creates financial aid for ~15% of students
- Types: scholarships, grants, discounts
- Amounts ranging from ₹5,000 to ₹30,000
- Includes conditions and effective dates

## Notes
- The script uses `ensureDocument` to avoid duplicates
- All records are linked to existing enrollments, students, batches, etc.
- The script handles missing relationships gracefully
- Can be run multiple times safely (won't create duplicates)

## Data Distribution
- **Attendance**: 5-8 records per student
- **Leave Requests**: ~30% of students
- **Fee Invoices**: All enrollments (up to 80)
- **Fee Payments**: For invoices with payments made
- **Financial Aid**: ~15% of students

