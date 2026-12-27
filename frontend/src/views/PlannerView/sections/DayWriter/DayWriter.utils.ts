import { toMinutes } from '@utils/toMinutes/toMinutes'
import { toTime } from '@utils/toTime/toTime'

import type { TWrittenItem } from '@hooks/api/planItems/usePlanner/usePlanner.types'

import { longestTitle, typeOptions } from '../ItemDialog/ItemForm/ItemForm.consts'
import {
  dayMinutes,
  dayWriterErrorText,
  shortestMinutes,
  usualMinutes,
  wakeUpMinutes,
  wakeUpWords,
  wordsByType,
} from './DayWriter.consts'
import type { IWrittenEntry } from './DayWriter.types'

const hour = String.raw`(?:[01]?\d|2[0-3])`
const clock = String.raw`${hour}[:.][0-5]\d`
const before = String.raw`(?<![\d:.\p{L}])`
const after = String.raw`(?![\d:.]*\d|\p{L})`
const rangePattern = new RegExp(
  String.raw`${before}(?:(?:from|od)\s+)?(${clock}|${hour})\s*(?:-|–|to|do)\s*(${clock}|${hour})${after}`,
  'iu',
)
const timePattern = new RegExp(String.raw`${before}(?:(?:at|from|o|od)\s+(${clock}|${hour})|(${clock}))${after}`, 'iu')
const linkingWord = /^(?:and then|then|later|next|potem|później|pozniej|następnie|nastepnie)\s+/i

const readClock = (text: string | undefined) => {
  const [hours = '', minutes = '00'] = text?.split(/[:.]/) ?? []
  return hours ? toMinutes(`${hours.padStart(2, '0')}:${minutes}`) : undefined
}

const toTitle = (text: string) => {
  const title = text
    .replace(/\s+/g, ' ')
    .replace(/^[\s\-–:.]+|[\s\-–:]+$/g, '')
    .replace(linkingWord, '')
  return title.charAt(0).toUpperCase() + title.slice(1)
}

const readEntry = (text: string): IWrittenEntry => {
  const range = rangePattern.exec(text)
  const time = range ?? timePattern.exec(text)
  const title = toTitle(time ? text.replace(time[0], ' ') : text)
  const start = readClock(range ? range[1] : (time?.[1] ?? time?.[2]))
  return { end: readClock(range?.[2]), start, title }
}

const readEntries = (text: string) =>
  text
    .split(/[\n,;]/)
    .filter((part) => part.trim())
    .map(readEntry)

const toUsualEnd = ({ end, title }: IWrittenEntry, start: number) =>
  end ?? (wakeUpWords.test(title) ? start + wakeUpMinutes : undefined)

const toNextStart = (previous: IWrittenEntry & { start: number }, waiting: ReadonlyArray<IWrittenEntry>) => {
  const end = toUsualEnd(previous, previous.start)
  const from = end ?? previous.start
  const timedIndex = waiting.findIndex(({ start }) => start !== undefined)
  const room = (waiting[timedIndex]?.start ?? Infinity) - from
  const shares = end === undefined ? timedIndex + 1 : timedIndex
  const share = Math.max(Math.floor(room / shares / shortestMinutes) * shortestMinutes, shortestMinutes)
  const step = room > 0 && timedIndex !== -1 ? Math.min(share, usualMinutes) : usualMinutes
  return Math.min(end ?? previous.start + step, dayMinutes - shortestMinutes)
}

const toStarts = (entries: ReadonlyArray<IWrittenEntry>, defaultStart: number) =>
  entries.reduce<Array<IWrittenEntry & { start: number }>>((placed, entry, index) => {
    const previous = placed.at(-1)
    const start = entry.start ?? (previous ? toNextStart(previous, entries.slice(index)) : defaultStart)
    return [...placed, { ...entry, start }]
  }, [])

export const readDay = (text: string, defaultStart: string): Array<TWrittenItem> => {
  const entries = toStarts(readEntries(text), toMinutes(defaultStart))

  return entries.map((entry) => {
    const { start, title } = entry
    const nextStart = Math.min(...entries.map((other) => other.start).filter((other) => other > start))
    const end = toUsualEnd(entry, start) ?? (nextStart === Infinity ? start + usualMinutes : nextStart)
    const minutes = (end - start + dayMinutes) % dayMinutes || usualMinutes
    return {
      durationSeconds: Math.max(minutes, shortestMinutes) * 60,
      startTime: toTime(start),
      title,
      type: wordsByType.find(([, words]) => words.test(title))?.[0] ?? 'TASK',
    }
  })
}

export const toRangeText = ({ durationSeconds, startTime }: TWrittenItem) =>
  `${startTime}–${toTime(toMinutes(startTime) + durationSeconds / 60)}`

export const toTypeText = ({ type }: TWrittenItem) =>
  type === 'TASK' ? '' : typeOptions.find(({ value }) => value === type)?.label

export const toDayText = (items: ReadonlyArray<TWrittenItem>) =>
  items.map((item) => `${toRangeText(item)} ${item.title}`).join('\n')

export const findDayError = (items: ReadonlyArray<TWrittenItem>) => {
  const untitled = items.find(({ title }) => !title)
  const long = items.find(({ title }) => title.length > longestTitle)
  if (untitled) {
    return `${dayWriterErrorText.untitled} ${untitled.startTime}`
  }
  if (long) {
    return `${dayWriterErrorText.long} ${long.title.slice(0, 40)}…`
  }
  return items.length === 0 ? dayWriterErrorText.empty : undefined
}
