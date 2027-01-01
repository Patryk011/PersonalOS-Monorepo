import { expect, type Page, test } from '@playwright/test'

import { mockSession, openPage, saveVideo } from './helpers'

const silentFrame = Buffer.concat([Buffer.from([0xff, 0xfb, 0x90, 0]), Buffer.alloc(413)])
const toSong = (name: string) => ({
  buffer: Buffer.concat(Array.from({ length: 2000 }, () => silentFrame)),
  mimeType: 'audio/mpeg',
  name,
})

const listenToNoise = () => {
  const connect = AudioNode.prototype.connect as (this: AudioNode, target: AudioNode) => AudioNode
  AudioNode.prototype.connect = function connectWithMeter(this: AudioNode, target: AudioNode) {
    if (target instanceof AudioDestinationNode) {
      const meter = new AnalyserNode(this.context)
      connect.call(this, meter)
      Object.assign(globalThis, { meter })
    }
    return connect.call(this, target)
  } as typeof AudioNode.prototype.connect
}

const readLoudness = (page: Page) =>
  page.evaluate(() => {
    const samples = new Float32Array(1024)
    ;(globalThis as unknown as { meter: AnalyserNode }).meter.getFloatTimeDomainData(samples)
    return Math.max(...samples)
  })

const fakeYouTubeApi = `
  window.calls = []
  window.YT = {
    Player: class {
      constructor(frame, { events }) { setTimeout(events.onReady) }
      pauseVideo() { calls.push('pause') }
      playVideo() { calls.push('play') }
    },
  }
  onYouTubeIframeAPIReady()
`

const readCalls = (page: Page) => page.evaluate(() => (globalThis as unknown as { calls: Array<string> }).calls)

const isSilent = (page: Page) => page.locator('audio').evaluate((audio: HTMLAudioElement) => audio.paused)

test.beforeEach(async ({ page }) => {
  await mockSession(page)
  const serverTime = new Date().toISOString()
  const overview = {
    activeSession: null,
    date: '2027-01-13',
    recentSessions: [],
    serverTime,
    todayActualSeconds: 0,
    todayCompletedSessions: 0,
    todayPlannedSeconds: 3000,
    weekActualSeconds: 0,
    weekFrom: '2027-01-11',
    weekPlannedSeconds: 18_000,
    weekTo: '2027-01-17',
  }
  const session = { id: 'session', kind: 'WORK', pausedAt: null, pausedSeconds: 0, plannedSeconds: 3000 }
  const server = { activeSession: null as null | object }
  await page.route('**/api/v1/focus/summary', (route) =>
    route.fulfill({ json: { ...overview, ...server, todayPlannedSessions: 1 } }),
  )
  await page.route('**/api/v1/focus/daily-stats?*', (route) => route.fulfill({ json: [] }))
  await page.route('**/api/v1/focus/sessions?*', (route) => route.fulfill({ json: [] }))
  await page.route('**/api/v1/plan-items?*', (route) => route.fulfill({ json: { items: [], overlaps: [] } }))
  await page.route('**/api/v1/tasks?*', (route) => route.fulfill({ json: [] }))
  await page.route('**/api/v1/focus/sessions', async (route) => {
    server.activeSession = { ...session, startedAt: serverTime, status: 'RUNNING' }
    await route.fulfill({ json: server.activeSession, status: 201 })
  })
  await page.route('**/api/v1/focus/sessions/session/pause', async (route) => {
    server.activeSession = { ...session, pausedAt: serverTime, startedAt: serverTime, status: 'PAUSED' }
    await route.fulfill({ json: server.activeSession })
  })
})

test.afterEach(saveVideo)

test('Music starts and pauses with the timer and keeps playing on other pages', async ({ page }) => {
  await page.setViewportSize({ height: 800, width: 320 })
  const main = await openPage(page, '/focus/pomodoro')
  const music = main.getByRole('region', { name: 'Music' })
  await music
    .getByLabel('Add mp3 files')
    .setInputFiles([
      toSong('Rain.mp3'),
      toSong(`Lofi ${'beats '.repeat(20)}.mp3`),
      { ...toSong('page.mp3'), buffer: Buffer.from('<script>') },
    ])
  await expect(music.getByLabel('Add mp3 files')).toHaveAccessibleDescription(/Not added: page\./)
  await expect(music.getByRole('listitem')).toHaveCount(2)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

  await main.getByRole('button', { name: 'Start focus' }).click()
  await expect(music.getByRole('button', { name: 'Pause Rain' })).toBeVisible()
  expect(await isSilent(page)).toBe(false)

  await page.getByRole('link', { name: 'Today' }).click()
  await page.getByRole('button', { name: 'Pause music' }).click()
  await expect(page.getByRole('button', { name: 'Play music' })).toBeVisible()
  expect(await isSilent(page)).toBe(true)

  await page.getByRole('link', { name: 'Focus' }).click()
  await music.getByRole('button', { name: /^Play Lofi/ }).click()
  await expect(music.getByRole('button', { name: /^Pause Lofi/ })).toBeVisible()
  await main.getByRole('button', { exact: true, name: 'Pause' }).click()
  await expect(music.getByRole('button', { name: /^Play Lofi/ })).toBeVisible()
  expect(await isSilent(page)).toBe(true)
})

test('Rain plays with the timer and can be stopped on other pages', async ({ page }) => {
  await page.setViewportSize({ height: 800, width: 320 })
  await page.addInitScript(listenToNoise)
  const main = await openPage(page, '/focus/pomodoro')
  const noise = main.getByRole('region', { name: 'Background noise' })
  await noise.getByText('Rain').click()
  await expect.poll(() => readLoudness(page)).toBeGreaterThan(0.01)
  await noise.getByLabel('Noise volume').fill('0.2')
  await main.getByRole('button', { name: 'Start focus' }).click()
  await main.getByRole('button', { exact: true, name: 'Pause' }).click()

  await page.getByRole('link', { name: 'Today' }).click()
  await page.getByRole('button', { name: 'Play music' }).click()
  await page.getByRole('button', { name: 'Pause music' }).click()
  await expect(page.getByRole('button', { name: 'Play music' })).toBeVisible()

  await page.getByRole('link', { name: 'Focus' }).click()
  await expect(noise.getByRole('radio', { name: 'Rain' })).toBeChecked()
  await noise.getByText('None').click()
  await expect(noise.getByLabel('Noise volume')).toHaveCount(0)
})

test('Play music starts a track, fetches an expired link again and skips to the next one', async ({ page }) => {
  const host = 'https://music.account.r2.cloudflarestorage.com'
  const links = [
    { expiresAt: '2020-01-01T00:00:00Z', url: `${host}/old.mp3` },
    { expiresAt: '2099-01-01T00:00:00Z', url: `${host}/new.mp3` },
  ]
  const track = {
    artist: 'Ann Artist',
    durationSeconds: 1800,
    licenseName: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    sourceUrl: 'https://example.org/music',
  }
  await page.route('**/api/v1/audio-tracks', (route) => {
    const { expiresAt, url } = links.shift() ?? { expiresAt: '', url: '' }
    const tracks = ['Dawn', 'Dusk'].map((title) => ({ ...track, id: title, title, url: `${url}?${title}` }))
    return route.fulfill({ json: { expiresAt, tracks } })
  })
  await page.route(`${host}/*`, (route) =>
    route.request().url().includes('new.mp3')
      ? route.fulfill({ body: toSong('Dawn.mp3').buffer, contentType: 'audio/mpeg' })
      : route.fulfill({ status: 403 }),
  )
  await page.setViewportSize({ height: 800, width: 320 })
  const main = await openPage(page, '/focus/pomodoro')
  const music = main.getByRole('region', { name: 'Music' })
  await expect(music.getByRole('button', { name: 'Next track' })).toHaveCount(0)
  await music.getByRole('button', { name: 'Play music' }).click()
  await expect
    .poll(() => page.locator('audio').evaluate((audio: HTMLAudioElement) => audio.currentTime))
    .toBeGreaterThan(0)
  await expect(music.getByRole('button', { name: 'Pause music' })).toBeVisible()
  await expect(music).toContainText('Ann Artist')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

  const first = await page.locator('audio').getAttribute('src')
  const next = first?.endsWith('Dawn') ? 'Dusk' : 'Dawn'
  await music.getByRole('button', { name: 'Next track' }).click()
  await expect(music.getByText(next)).toBeVisible()
  await expect(page.locator('audio')).toHaveAttribute('src', `${host}/new.mp3?${next}`)

  await music.getByRole('button', { name: 'Pause music' }).click()
  await expect(music.getByRole('button', { name: 'Play music' })).toBeVisible()
  await main.getByRole('button', { name: 'Start focus' }).click()
  await expect(music.getByRole('button', { name: 'Pause music' })).toBeVisible()
})

test('A damaged file is removed and the next one plays', async ({ page }) => {
  const main = await openPage(page, '/focus/pomodoro')
  const music = main.getByRole('region', { name: 'Music' })
  const damaged = { ...toSong('Damaged.mp3'), buffer: Buffer.from('ID3 <script>alert(1)</script>') }
  await music.getByLabel('Add mp3 files').setInputFiles([damaged, toSong('Rain.mp3')])
  await music.getByRole('button', { name: 'Play Damaged' }).click()

  await expect(music.getByRole('button', { name: 'Pause Rain' })).toBeVisible()
  await expect(music.getByRole('listitem')).toHaveCount(1)
  await expect(music).toContainText('Damaged could not be played, so it was removed.')
  await music.getByRole('button', { name: 'Remove Rain' }).click()
  await expect(music.getByRole('listitem')).toHaveCount(0)
  await expect.poll(() => isSilent(page)).toBe(true)
})

test('A YouTube link opens a visible player that follows the timer, other links do not', async ({ page }) => {
  await page.route('https://www.youtube-nocookie.com/**', (route) =>
    route.fulfill({ body: '<p>Player</p>', contentType: 'text/html' }),
  )
  await page.route('https://www.youtube.com/iframe_api', (route) =>
    route.fulfill({ body: fakeYouTubeApi, contentType: 'text/javascript' }),
  )
  await page.setViewportSize({ height: 800, width: 320 })
  const main = await openPage(page, '/focus/pomodoro')
  const youTube = main.getByRole('region', { name: 'YouTube' })
  const link = youTube.getByLabel('YouTube link')
  await link.fill('https://www.youtube.com.example.com/watch?v=jfKfPfyJRdk')
  await youTube.getByRole('button', { name: 'Open player' }).click()
  await expect(link).toHaveAccessibleDescription('Paste a link to a YouTube video or playlist.')

  await link.fill('https://youtu.be/jfKfPfyJRdk')
  await youTube.getByRole('button', { name: 'Open player' }).click()
  const player = youTube.getByTitle('YouTube player')
  await expect(player.contentFrame().getByText('Player')).toBeVisible()
  const size = await player.boundingBox()
  expect(size?.width).toBeGreaterThanOrEqual(200)
  expect(size?.height).toBeGreaterThanOrEqual(200)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

  await page.setViewportSize({ height: 800, width: 1280 })
  await expect(player).toBeInViewport({ ratio: 1 })
  await expect(main.getByRole('button', { name: 'Start focus' })).toBeInViewport({ ratio: 1 })
  await main.getByRole('button', { name: 'Start focus' }).click()
  await main.getByRole('button', { exact: true, name: 'Pause' }).click()
  await expect.poll(() => readCalls(page)).toEqual(['play', 'pause'])
  await youTube.getByRole('button', { name: 'Close player' }).click()
  await expect(link).toHaveValue('')
})
