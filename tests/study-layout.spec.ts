import { test, expect } from '@playwright/test'

// Exercise a classic scrollbar even on systems that normally use overlay scrollbars.
test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } })

test('study navigation stays aligned when progress needs a scrollbar', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 890 })
  await page.goto('/nl/preview', { waitUntil: 'networkidle' })
  await page.addStyleTag({ content: 'html::-webkit-scrollbar { width: 15px }' })
  const geometry = () =>
    page.locator('header, nav, main').evaluateAll((elements) =>
      elements.map((element) => {
        const { x, width } = element.getBoundingClientRect()
        return { x, width }
      }),
    )
  const original = await geometry()
  expect(original).toHaveLength(3)
  for (const name of ['Studieplan', 'Voortgang', 'Leren']) {
    await page.getByRole('button', { name, exact: true }).click()
    await expect(page.getByRole('button', { name, exact: true })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(await geometry()).toEqual(original)
  }
})
