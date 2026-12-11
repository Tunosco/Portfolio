import { expect, test } from '@playwright/test'

test('le portfolio s’ouvre et les sections clés fonctionnent', async ({ page, request }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))

  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'DATA CITY' })).toBeVisible()
  // Phaser est chargé à part : le jeu doit quand même démarrer
  await expect(page.locator('.game-host canvas')).toBeAttached({ timeout: 15_000 })

  // projets → fiche Parcoursup → diapositive WebP réellement chargée
  await page.getByRole('button', { name: 'Voir directement les projets' }).click()
  await page.locator('.project-row', { hasText: 'Parcoursup' }).click()
  const slide = page.locator('.slides-view img')
  await expect(slide).toHaveAttribute('src', /\.webp$/)
  await expect.poll(() => slide.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)

  // fichiers téléchargeables
  const cv = await request.get('cv/CV.pdf')
  expect(cv.ok()).toBe(true)
  expect(cv.headers()['content-type']).toContain('pdf')
  expect((await request.head('projects/ventes-hypermarche/Ventes_Hypermarche.pbix')).ok()).toBe(true)

  expect(errors).toEqual([])
})
