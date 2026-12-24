import type { Page, TestInfo } from '@playwright/test'
import { basename, join } from 'node:path'

export const openPage = async (page: Page, path: string) => {
  await page.goto(path)
  await page.evaluate(() => document.fonts.ready)
  return page.getByRole('main')
}

export const saveVideo = async ({ page }: { page: Page }, testInfo: TestInfo) => {
  const video = page.video()
  if (!video) {
    return
  }
  const retry = testInfo.retry > 0 ? `retry${testInfo.retry}` : ''
  const name = [basename(testInfo.file, '.spec.ts'), testInfo.title, retry]
    .join(' ')
    .trim()
    .replace(/[^a-z0-9]+/gi, '-')
  await page.close()
  await video.saveAs(join(testInfo.project.outputDir, `${name}.webm`))
  await video.delete()
}
