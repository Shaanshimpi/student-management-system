# Enrollment Seed File

## Overview
The `seed-enrollments.ts` file is a standalone seed script that creates approximately 80 enrollments in the database.

## Purpose
This script:
- Finds existing students, batches, tracks, and class groups
- Creates enrollments for students who don't have any
- Ensures you have at least 80 enrollments total
- Avoids creating duplicate enrollments

## Usage

### Run the enrollment seed directly:
```bash
cd ERP/codehub-management
cross-env NODE_OPTIONS=--no-deprecation tsx scripts/seed-enrollments.ts
```

### Optional: Add to package.json
You can add this script to `package.json` for convenience:
```json
"seed:enrollments": "cross-env NODE_OPTIONS=--no-deprecation tsx scripts/seed-enrollments.ts"
```

Then run with:
```bash
npm run seed:enrollments
```

## Prerequisites
- The main seed files should be run first to create:
  - Students (student-profiles)
  - Batches
  - Tracks
  - Class Groups

## What it does
1. Fetches all existing students, batches, tracks, class groups, and enrollments
2. Identifies students without enrollments
3. Creates enrollments to reach ~80 total
4. Assigns appropriate statuses (active, pending, completed, dropped)
5. Sets enrollment sources (website, referral, walkin, agency)
6. Generates unique enrollment numbers

## Notes
- The script uses `ensureDocument` to avoid duplicates
- Enrollment numbers are generated as: `ENR-{BATCH_CODE}-2025-{NUMBER}`
- The script will exit if no students or batches are found

