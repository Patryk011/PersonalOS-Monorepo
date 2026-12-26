import { expect, test } from 'vitest'

import { describeRejected, isPlayableFile, toTrack, toTrackName } from '@providers/MusicProvider/MusicProvider.utils'

const frame = Uint8Array.of(0xff, 0xfb, 0x90, 0)

test('only files that start like an mp3 are accepted, whatever their name says', async () => {
  const accepted = [new File([frame], 'rain.MP3'), new File(['ID3 tag'], 'lofi.mp3')]
  const refused = [
    new File(['<script>alert(1)</script>'], 'page.mp3', { type: 'audio/mpeg' }),
    new File(['RIFF'], 'wave.mp3'),
    new File([Uint8Array.of(0xff, 0xf1, 0x50)], 'aac.mp3'),
    new File([], 'empty.mp3'),
    new File([frame], 'song.mp3.html'),
  ]

  expect(await Promise.all(accepted.map(isPlayableFile))).toEqual([true, true])
  expect(await Promise.all(refused.map(isPlayableFile))).toEqual([false, false, false, false, false])
})

test('a file over the limit is refused without being read', async () => {
  const file = new File([frame], 'long.mp3')
  Object.defineProperty(file, 'size', { value: 201 * 1024 * 1024 })

  expect(await isPlayableFile(file)).toBe(false)
})

test('a track is always served as audio and its name has no hidden characters', async () => {
  const { name, url } = toTrack(new File([frame], '\u202Egnos\u0000.mp3', { type: 'text/html' }))
  const { headers } = await fetch(url)
  URL.revokeObjectURL(url)

  expect(name).toBe('gnos')
  expect(headers.get('content-type')).toBe('audio/mpeg')
  expect(toTrackName('.mp3')).toBe('Untitled')
})

test('files that were left out are named, a long list is shortened', () => {
  expect(describeRejected([], 0)).toBe('')
  expect(describeRejected(['a.txt', 'b.mp3', 'c', 'd', 'e'], 2)).toBe(
    'Not added: a.txt, b, c and 2 more. Choose mp3 files up to 200 MB. The list holds up to 50 files.',
  )
})
