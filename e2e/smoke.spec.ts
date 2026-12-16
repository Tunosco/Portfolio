import { devices, expect, test } from '@playwright/test'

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

test.describe('téléphone', () => {
  const { defaultBrowserType: _, ...pixel7 } = devices['Pixel 7']
  test.use(pixel7)

  test('le bouton A n’apparaît qu’à portée d’une cible et le joystick se relâche quand un dialogue s’ouvre', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.game-host canvas')).toBeAttached({ timeout: 15_000 })
    await page.locator('.menu-item').first().click()
    await expect(page.locator('.intro-keys')).toHaveCount(0) // pas d'aide clavier sur téléphone
    await page.getByRole('button', { name: 'Commencer l’exploration' }).click()

    const stick = page.locator('.stick')
    const a = page.locator('.action-btn')
    const dialogue = page.locator('.dialogue')
    await expect(stick).toBeVisible()
    await expect(a).toHaveCount(0)
    // la barre du haut ne doit pas élargir la scène au-delà de l'écran
    expect(await page.locator('.game-stage').evaluate((e) => e.clientWidth)).toBe(page.viewportSize()!.width)

    // vers le haut : Ambre, devant le point de départ, parle d'elle-même
    const push = async () => {
      const box = (await stick.boundingBox())!
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
      await page.mouse.down()
      await page.mouse.move(box.x + box.width / 2, box.y)
    }
    await push()
    await expect(dialogue).toBeVisible({ timeout: 15_000 })
    await expect(a).toHaveCount(0)
    await page.mouse.up()
    await page.keyboard.press('Escape')

    await push()
    await expect(a).toBeVisible({ timeout: 15_000 })
    await page.mouse.up()
    await a.dispatchEvent('pointerdown')
    await expect(page.locator('.dialogue, .window')).toBeVisible()
    await expect(a).toHaveCount(0)
  })
})
