# E2E Tests for Custom Views

## Setup

### Prerequisites
- Node.js 18+
- Playwright installed: `npm install -D @playwright/test`
- Test database with seed data

### Installation

```bash
npm install -D @playwright/test
npx playwright install
```

### Configuration

Create `playwright.config.ts`:

```typescript
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3001',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3001',
    reuseExistingServer: !process.env.CI,
  },
})
```

## Test Structure

```
tests/e2e/
  custom-views/
    student-360.spec.ts
    session-calendar.spec.ts
    class-group-board.spec.ts
    enrollment-pipeline.spec.ts
    attendance-heatmap.spec.ts
    leave-request-workflow.spec.ts
    mentor-roster.spec.ts
    invoice-ledger.spec.ts
    fee-plan-composer.spec.ts
    finance-snapshot.spec.ts
    announcement-studio.spec.ts
    event-planner.spec.ts
    notification-run-log.spec.ts
    support-desk.spec.ts
    metrics-explorer.spec.ts
  integration/
    filter-toolbar.spec.ts
    navigation.spec.ts
    standard-views.spec.ts
  helpers/
    auth.ts
    test-data.ts
```

## Running Tests

```bash
# Run all tests
npx playwright test

# Run specific test
npx playwright test student-360

# Run in UI mode
npx playwright test --ui

# Run with debug
npx playwright test --debug
```

## Test Examples

### Basic View Test

```typescript
import { test, expect } from '@playwright/test'

test('Student 360 Hub loads and displays students', async ({ page }) => {
  await page.goto('/admin/views/students')
  await expect(page.locator('h1')).toContainText('Student 360 Hub')
  await expect(page.locator('[data-testid="student-card"]').first()).toBeVisible()
})
```

### Filter Test

```typescript
test('Filter toolbar works correctly', async ({ page }) => {
  await page.goto('/admin/views/students')
  await page.click('[data-testid="filter-institute"]')
  await page.click('text=Test Institute')
  await expect(page.locator('[data-testid="student-card"]')).toHaveCount(5)
})
```

### Navigation Test

```typescript
test('Navigation between custom and standard views', async ({ page }) => {
  await page.goto('/admin/views/students')
  await page.click('text=Open Standard View')
  await expect(page).toHaveURL('/admin/collections/student-profiles')
})
```

## Test Coverage Goals

- [ ] All 15 custom views have basic load tests
- [ ] Filter functionality tested on 5+ views
- [ ] Navigation tested between custom and standard views
- [ ] Error handling tested (network errors, empty states)
- [ ] AbortError suppression verified
- [ ] Responsive behavior tested (mobile, tablet, desktop)

## CI Integration

Add to GitHub Actions or similar:

```yaml
- name: Run E2E tests
  run: npx playwright test
```


