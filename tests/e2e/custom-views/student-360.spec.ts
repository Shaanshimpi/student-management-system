import { test, expect } from '@playwright/test'

test.describe('Student 360 Hub', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to login and authenticate
    await page.goto('/admin/login')
    // Add login steps here based on your auth setup
    await page.goto('/admin/views/students')
  })

  test('loads and displays student directory', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Student 360 Hub')
    await expect(page.locator('text=Student directory')).toBeVisible()
  })

  test('navigates to individual student view', async ({ page }) => {
    const firstStudent = page.locator('[data-testid="student-card"]').first()
    await expect(firstStudent).toBeVisible()
    await firstStudent.click()
    await expect(page).toHaveURL(/\/admin\/views\/students\/\d+/)
  })

  test('filter toolbar works', async ({ page }) => {
    await page.click('text=Institute')
    await page.click('text=Test Institute')
    // Verify filtered results
    await expect(page.locator('[data-testid="student-card"]')).toBeVisible()
  })

  test('links to standard view', async ({ page }) => {
    await page.click('text=Open Standard View')
    await expect(page).toHaveURL('/admin/collections/student-profiles')
  })
})


