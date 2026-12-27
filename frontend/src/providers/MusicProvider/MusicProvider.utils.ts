import { apiRequest } from '@services/api/apiRequest'

import { largestFileMegabytes, mostTracks, shownNames, untitledTrack } from './MusicProvider.consts'
import type { ILibrary, ITrack } from './MusicProvider.types'

export const isMp3Start = ([first = 0, second = 0, third = 0]: Uint8Array) => {
  const hasTag = String.fromCharCode(first, second, third) === 'ID3'
  const isLayer3Frame = first === 0xff && (second & 0xe6) === 0xe2 && (second & 0x18) !== 0x08
  return hasTag || isLayer3Frame
}

export const isPlayableFile = async (file: File) => {
  if (!/\.mp3$/i.test(file.name) || file.size > largestFileMegabytes * 1024 * 1024) {
    return false
  }
  const start = await file
    .slice(0, 3)
    .arrayBuffer()
    .catch(() => new ArrayBuffer(0))
  return isMp3Start(new Uint8Array(start))
}

export const toTrackName = (fileName: string) =>
  fileName
    .replace(/\.mp3$/i, '')
    .replaceAll(/\p{C}/gu, '')
    .trim() || untitledTrack

// A blob address belongs to this site's origin, so the fixed type keeps a disguised HTML file from opening as a page.
export const toTrack = (file: File): ITrack => {
  const url = URL.createObjectURL(file.slice(0, file.size, 'audio/mpeg'))
  return { id: url, name: toTrackName(file.name), url }
}

export const loadLibrary = async (): Promise<ILibrary> => {
  const { expiresAt, tracks } = await apiRequest('get', '/api/v1/audio-tracks')
  return { expiresAt: Date.parse(expiresAt), tracks: tracks.map(({ title, ...track }) => ({ ...track, name: title })) }
}

export const describeRejected = (fileNames: ReadonlyArray<string>, hiddenCount: number) => {
  const names = fileNames.slice(0, shownNames).map(toTrackName).join(', ')
  const more = fileNames.length > shownNames ? ` and ${fileNames.length - shownNames} more` : ''
  return [
    fileNames.length > 0 && `Not added: ${names}${more}. Choose mp3 files up to ${largestFileMegabytes} MB.`,
    hiddenCount > 0 && `The list holds up to ${mostTracks} files.`,
  ]
    .filter(Boolean)
    .join(' ')
}
