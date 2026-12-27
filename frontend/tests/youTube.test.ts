import { expect, test } from 'vitest'

import { toPlayerUrl } from '@views/PomodoroView/sections/YouTube/YouTube.utils'

const player = 'https://www.youtube-nocookie.com/embed/jfKfPfyJRdk?loop=1&playlist=jfKfPfyJRdk'

test('every usual form of a YouTube link opens the same player', () => {
  const links = [
    'https://www.youtube.com/watch?v=jfKfPfyJRdk&t=30s&list=RDjfKfPfyJRdk',
    'https://youtu.be/jfKfPfyJRdk?si=abc',
    'https://m.youtube.com/live/jfKfPfyJRdk',
    'https://music.youtube.com/watch?v=jfKfPfyJRdk',
    'https://youtube.com/shorts/jfKfPfyJRdk',
  ]

  expect(links.map(toPlayerUrl)).toEqual(links.map(() => player))
  expect(toPlayerUrl('https://www.youtube.com/playlist?list=PL1234567890abcdef')).toBe(
    'https://www.youtube-nocookie.com/embed/videoseries?list=PL1234567890abcdef&loop=1',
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

  expect(links.map(toPlayerUrl)).toEqual(links.map(() => undefined))
})
