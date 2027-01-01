import { test, expect } from '@playwright/test'
test('atlas, primary dentition, surface markings and quiz feedback', async ({ page }) => {
  await page.goto('/nl/preview')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await button('Gebitsatlas').click()
  const teeth = page.locator('.archMap button')
  await expect(teeth).toHaveCount(32)
  await button('FDI 36').click()
  await expect(page.locator('h1')).toContainText('Eerste molaar · onder links')
  await button('Mesiaal').click()
  await button('Occlusaal').click()
  await expect(page.locator('.surfaceControls b')).toHaveText('MO')
  await page.getByLabel('Melkgebit').check()
  await expect(teeth).toHaveCount(20)
  await button('FDI 54').click()
  await expect(page.locator('h1')).toContainText('Eerste molaar · boven rechts')
  await button('Element zoeken').click()
  for (let n = 0; n < 8; n++) {
    const id = Number((await page.locator('h1').innerText()).slice(-2))
    await teeth.nth((Math.floor(id / 10) - 5) * 5 + (id % 10) - 1).click()
    await button('Controleer antwoord').click()
    await expect(page.locator('.answerNote b')).toHaveText('Goed')
    await button('Verder').click()
  }
  await expect(page.locator('h1')).toContainText('8 / 8')
  await button('Registreren').click()
  await teeth.nth(3).click()
  await button('Mesiaal').click()
  await button('Controleer antwoord').click()
  await expect(page.locator('.answerNote')).toContainText('FDI')
})
test('probe exercise evaluates six measurements on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/en/preview')
  await page.getByText('Periodontal measurements', { exact: true }).click()
  await page.getByText('Practice six readings').click()
  for (const [d, r] of [
    [3, 0],
    [4, 2],
    [2, 4],
    [6, 1],
    [5, 0],
    [3, 3],
  ]) {
    for (const [i, n] of [d, r, d + r].entries())
      await page.getByRole('spinbutton').nth(i).fill(String(n))
    await page.getByRole('button', { name: 'Check answer' }).click()
    await expect(page.locator('.probeForm')).toContainText('Correct')
    await page.getByRole('button', { name: 'Continue' }).click()
  }
  await expect(page.locator('h1')).toHaveText('6 / 6')
})
