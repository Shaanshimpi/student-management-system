import { test, expect } from '@playwright/test'

test.describe('Navigation between Custom and Standard Views', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/login')
    // Add login steps
  })

  test('can navigate from custom view to standard view', async ({ page }) => {
    await page.goto('/admin/views/students')
    await page.click('text=Open Standard View')
    await expect(page).toHaveURL('/admin/collections/student-profiles')
  })

  test('can navigate from standard view to custom view via banner', async ({ page }) => {
    await page.goto('/admin/collections/student-profiles')
    await page.click('text=Open Student 360 Hub')
    await expect(page).toHaveURL('/admin/views/students')
  })

  test('standard CRUD operations still work', async ({ page }) => {
    await page.goto('/admin/collections/student-profiles')
    await page.click('text=Create New')
    // Verify create form loads
    await expect(page.locator('input[name="displayName"]')).toBeVisible()
  })
})


