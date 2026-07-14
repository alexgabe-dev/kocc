import { test, expect } from '@playwright/test'
test.skip(!process.env.VITE_ENABLE_AUTH_MOCKS, 'Requires VITE_ENABLE_AUTH_MOCKS=true')
test('new user reaches the age step from registration', async ({ page }) => {
  await page.goto('/register')
  await page.getByLabel('Email cím').fill('new@kocc.test')
  await page.getByLabel('Jelszó').fill('password1')
  await page.getByLabel('Jelszó újra').fill('password1')
  await page.getByRole('button', { name: 'Fiók létrehozása' }).click()
  await expect(page.getByText('Elmúltál 18 éves?')).toBeVisible()
})
test('invite flow preserves the invite through registration', async ({ page }) => {
  await page.goto('/join/ABC123')
  await expect(page).toHaveURL(/register/)
  await expect(page.evaluate(() => sessionStorage.getItem('kocc:invite'))).resolves.toBe('ABC123')
})
