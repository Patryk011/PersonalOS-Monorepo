import { expect, test } from 'vitest'

import { isMostlyVisible } from '@hooks/useYouTubePlayer/useYouTubePlayer.utils'

import { toPlayerUrl } from '@views/PomodoroView/sections/YouTube/YouTube.utils'

const player =
  'https://www.youtube-nocookie.com/embed/jfKfPfyJRdk?loop=1&playlist=jfKfPfyJRdk&enablejsapi=1&origin=https%3A%2F%2Fapp.test'

test('every usual form of a YouTube link opens the same player', () => {
  const links = [
    'https://www.youtube.com/watch?v=jfKfPfyJRdk&t=30s&list=RDjfKfPfyJRdk',
    'https://youtu.be/jfKfPfyJRdk?si=abc',
    'https://m.youtube.com/live/jfKfPfyJRdk',
    'https://music.youtube.com/watch?v=jfKfPfyJRdk',
    'https://youtube.com/shorts/jfKfPfyJRdk',
  ]

  expect(links.map((link) => toPlayerUrl(link, 'https://app.test'))).toEqual(links.map(() => player))
  expect(toPlayerUrl('https://www.youtube.com/playlist?list=PL1234567890abcdef', 'https://app.test')).toBe(
    'https://www.youtube-nocookie.com/embed/videoseries?list=PL1234567890abcdef&loop=1&enablejsapi=1&origin=https%3A%2F%2Fapp.test',
  )
})

test('any other address is refused', () => {
  const links = [
    '',
    'jfKfPfyJRdk',
    'javascript:alert(1)//www.youtube.com/watch?v=jfKfPfyJRdk',
    'data:text/html,<script>alert(1)</script>',
    'http://www.youtube.com/watch?v=jfKfPfyJRdk',
    'https://www.youtube.com.example.com/watch?v=jfKfPfyJRdk',
    'https://www.youtube.com@example.com/watch?v=jfKfPfyJRdk',
    'https://example.com/?u=https://youtu.be/jfKfPfyJRdk',
    'https://www.youtube.com/watch?v="><script>',
    'https://youtu.be/../redirect',
    'https://www.youtube.com/redirect?q=https://example.com',
  ]

  expect(links.map((link) => toPlayerUrl(link, 'https://app.test'))).toEqual(links.map(() => undefined))
})

test('the timer may start a video only while more than half of the player is on screen', () => {
  expect(isMostlyVisible({ bottom: 700, height: 200, top: 500 }, 800)).toBe(true)
  expect(isMostlyVisible({ bottom: 110, height: 200, top: -90 }, 800)).toBe(true)
  expect(isMostlyVisible({ bottom: 900, height: 200, top: 700 }, 800)).toBe(false)
  expect(isMostlyVisible({ bottom: 1200, height: 200, top: 1000 }, 800)).toBe(false)
})
