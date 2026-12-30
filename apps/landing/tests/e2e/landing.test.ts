import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { projects } from '../../src/lib/projects.ts'

// Keep the published destinations independent of the Worker catalogue.
const destinations = {
  wotex: 'https://github.com/wotex-project',
  ghostshift: 'https://github.com/ghostshift-assembly'
}

for (const project of Object.values(projects)) {
  test(`${project.name}: a stale project path leads back to its own landing page`, async ({
    page
  }) => {
    const root = `http://${project.id}.localhost:24176/`
    const stale = await page.goto(`${root}projects/retired`)
    expect(stale?.status()).toBe(404)
    await page.getByRole('link', { name: project.host, exact: true }).click()
    await expect(page).toHaveURL(root)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `https://${project.host}/`
    )
    await expect(page.getByRole('heading', { level: 1, name: project.name })).toBeVisible()

    const link = page.getByRole('link')
    await expect(link).toHaveAttribute('href', destinations[project.id])
    // Observe the browser's navigation without contacting the destination.
    await page.route('https://**', (route) => route.fulfill({ status: 204 }))
    const navigation = page.waitForRequest((request) => request.isNavigationRequest())
    await link.click()
    expect((await navigation).url()).toBe(destinations[project.id])
  })

  test(`${project.name}: responsive, accessible and self-contained`, async ({ page }, info) => {
    const requests: string[] = []
    const failedResponses: string[] = []
    page.on('request', (request) => requests.push(request.url()))
    page.on('response', (response) => {
      if (response.status() >= 400) {
        failedResponses.push(`${response.status()} ${response.url()}`)
      }
    })
    await page.goto(`http://${project.id}.localhost:24176/`)
    await page.evaluate(() => document.fonts.ready)
    await expect(page.getByRole('heading', { level: 1, name: project.name })).toBeVisible()
    const mark = page.getByRole('img', { name: `${project.name} mark` })
    await expect(mark).toBeVisible()
    await expect(mark.locator('svg')).toBeVisible()
    await expect(mark.locator('img')).toHaveCount(0)
    await expect(page.locator('script, form, iframe')).toHaveCount(0)
    expect(requests.every((url) => new URL(url).hostname === `${project.id}.localhost`)).toBe(true)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    const results = await new AxeBuilder({ page }).analyze()
    expect(results.violations).toEqual([])
    if (project.link) {
      await page.keyboard.press('Tab')
      await expect(page.getByRole('link', { name: project.link.label })).toBeFocused()
    }
    const bounds = await page.locator('.landing-composition').boundingBox()
    expect(bounds).not.toBeNull()
    if (info.project.name === 'chromium' && bounds) {
      expect(Math.abs(bounds.x + bounds.width / 2 - 720)).toBeLessThan(1)
      expect(Math.abs(bounds.y + bounds.height / 2 - 450)).toBeLessThan(1)
    }
    await page.screenshot({ path: info.outputPath(`${project.id}.png`), fullPage: true })
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '200%'
    })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    expect(failedResponses).toEqual([])
  })
}
