import type { TWrittenItem } from '@hooks/api/planItems/usePlanner/usePlanner.types'

export const dayWriterText = {
  example: '8:00 Wake up\n9:00 Work\n17:30 Gym',
  hint: 'One thing per line, or separated by commas. Each lasts until the next one, unless you write 9-17.',
  label: 'Write your day',
  oneLineExample: '17:30 Gym',
  preview: 'How it will look',
  submit: 'Add to the day',
}

export const dayWriterErrorText = {
  empty: 'Write at least one thing',
  long: 'Shorten this to 200 characters:',
  untitled: 'Write what happens at',
}

export const usualMinutes = 60

export const wakeUpMinutes = 15

export const shortestMinutes = 5

export const dayMinutes = 24 * 60

export const longestText = 5000

export const wakeUpWords = /wake|pobudk|wsta/i

export const wordsByType: ReadonlyArray<[type: TWrittenItem['type'], words: RegExp]> = [
  ['WORKOUT', /gym|workout|training|jogging|siłowni|silowni|trening|bieganie/i],
  ['MEDITATION', /medit|medyt/i],
  ['BREAK', /break|lunch|dinner|przerw|śniadani|sniadani|obiad|kolacj/i],
  ['FOCUS', /focus|deep work|skupieni/i],
]
