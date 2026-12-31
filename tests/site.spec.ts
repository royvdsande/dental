import { test, expect } from '@playwright/test'
test('landing gallery, language, theme, FAQ and login', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveURL(/\/en$/)
  await page.getByRole('button', { name: 'Tooth anatomy' }).click()
  await expect(page.getByRole('dialog')).toContainText('3D anatomy is in development')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Is DentalBoost free?' }).click()
  await expect(page.getByText('Yes. Creating an account', { exact: false })).toBeVisible()
  await page.getByRole('button', { name: 'Platform', exact: true }).click()
  await page.getByRole('combobox').selectOption('nl')
  await expect(page.locator('h1')).toContainText('tandheelkunde')
  await page.goto('/nl')
  await page.getByRole('button', { name: 'Thema wisselen' }).click()
  await expect(page.locator('html')).toHaveClass(/dark/)
  await page.goto('/nl/dashboard')
  await expect(page).toHaveURL(/\/nl\/login/)
  await page.getByRole('link', { name: 'Wachtwoord vergeten?' }).click()
  await expect(page.getByRole('button', { name: 'Verstuur herstellink' })).toBeVisible()
  await page.goto('/nl/auth/callback')
  await expect(page.getByRole('main').getByRole('alert')).toContainText('ongeldig')
})
test('guest dashboard logs time, persists, changes target, removes a session', async ({ page }) => {
  await page.goto('/en/preview')
  await page.getByRole('button', { name: 'Log study time' }).click()
  await page.getByRole('button', { name: 'Add session' }).click()
  await expect(page.getByText('Daily goal reached')).toBeVisible()
  await page.reload()
  await expect(page.getByText('Daily goal reached')).toBeVisible()
  await page.getByRole('button', { name: 'Edit plan' }).click()
  await page.getByRole('button', { name: '30 min' }).click()
  await page.getByRole('button', { name: 'Save changes' }).click()
  await expect(page.getByText('Changes saved.')).toBeVisible()
  await page.getByRole('button', { name: 'Dashboard', exact: true }).click()
  await expect(page.getByText('15 min to go')).toBeVisible()
  await page.getByRole('button', { name: 'Delete session' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Delete session' }).click()
  await expect(page.getByText('30 min to go')).toBeVisible()
})
test('account onboarding, session and logout', async ({ page }) => {
  const email = process.env.TEST_ACCOUNT,
    password = process.env.TEST_PASSWORD
  test.skip(!email || !password, 'Provide a fresh disposable test account')
  await page.goto('/en/login')
  await page.locator('[name=email]').fill(email!)
  await page.locator('[name=password]').fill(password!)
  await page.getByRole('button', { name: 'Log in' }).click()
  await expect(page).toHaveURL(/onboarding/, { timeout: 15000 })
  await page.getByLabel('First name').fill('Test')
  for (let n = 0; n < 2; n++) await page.getByRole('button', { name: 'Continue' }).click()
  await page.getByRole('button', { name: 'Open dashboard' }).click()
  await expect(page.getByText('Hi, Test!')).toBeVisible({ timeout: 15000 })
  await page.getByRole('button', { name: 'Log study time' }).click()
  await page.getByRole('button', { name: 'Add session' }).click()
  await expect(page.getByText('Daily goal reached')).toBeVisible()
  await page.reload()
  await expect(page.getByText('Daily goal reached')).toBeVisible()
  await page.getByRole('button', { name: 'Log out' }).click()
  await expect(page).toHaveURL(/\/en$/)
  await page.goto('/en/dashboard')
  await expect(page).toHaveURL(/login/)
})
test('private avatar upload and disposable account removal', async ({ page }) => {
  const email = process.env.TEST_ACCOUNT,
    password = process.env.TEST_PASSWORD
  test.skip(
    !email?.match(/^db-e2e-[a-f0-9-]+@example\.invalid$/) ||
      !password ||
      process.env.DELETE_DISPOSABLE !== 'true',
    'Requires disposable test account',
  )
  await page.goto('/en/login')
  await page.locator('[name=email]').fill(email!)
  await page.locator('[name=password]').fill(password!)
  await page.getByRole('button', { name: 'Log in' }).click()
  await page.getByRole('button', { name: 'Settings' }).click()
  await page.locator('[name=photo]').setInputFiles('public/molar.webp')
  await page
    .locator('form')
    .filter({ has: page.locator('[name=photo]') })
    .getByRole('button', { name: 'Save changes' })
    .click()
  await page.locator('img.avatar').first().waitFor()
  await page.getByRole('button', { name: 'Settings' }).click()
  await page.getByRole('button', { name: 'Delete account' }).click()
  await page.getByRole('dialog').locator('[name=email]').fill(email!)
  await page.getByRole('dialog').getByRole('button', { name: 'Delete account' }).click()
  await expect(page).toHaveURL(/\/en$/, { timeout: 15000 })
})
test('Google OAuth reaches the Google authorization endpoint', async ({ page }) => {
  await page.goto('/en/login')
  const google = page.getByRole('button', { name: 'Continue with Google' })
  test.skip(!(await google.count()), 'Google provider disabled')
  await page.route('https://accounts.google.com/**', (r) =>
    r.fulfill({ status: 200, body: 'Authorization redirect' }),
  )
  await google.click()
  await page.waitForURL(/^https:\/\/accounts\.google\.com\//)
  const dest = new URL(page.url())
  expect(dest.searchParams.get('redirect_uri')).toMatch(
    /^https:\/\/[a-z]+\.supabase.co\/auth\/v1\/callback$/,
  )
})
