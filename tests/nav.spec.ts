import { test, expect } from '@playwright/test'
for (const width of [1440, 390])
  test('scrolling navigation ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 820 })
    await page.goto('/en', { waitUntil: 'networkidle' })
    const bar = page.getByRole('banner')
    const original = await bar.boundingBox()
    await page.mouse.wheel(0, 320)
    await expect(bar).toHaveAttribute('data-compact', 'true')
    await expect
      .poll(async () => Math.round((await bar.boundingBox())!.y))
      .toBe(width > 960 ? 16 : 11)
    await expect
      .poll(async () => Math.round((await bar.boundingBox())!.width))
      .toBe(width > 960 ? 768 : width - 24)
    await page.screenshot({ path: '/tmp/dbscroll' + width + '.jpg', quality: 94 })
    await bar.getByRole('button', { name: width > 960 ? 'Platform' : 'Menu' }).click()
    await expect(bar.getByRole('combobox')).toBeVisible()
    await page.keyboard.press('Escape')
    await page.mouse.wheel(0, -550)
    await expect(bar).toHaveAttribute('data-compact', 'false')
    await expect
      .poll(async () => Math.round((await bar.boundingBox())!.width))
      .toBe(original!.width)
  })
