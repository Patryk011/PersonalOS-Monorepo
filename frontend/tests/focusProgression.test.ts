import { expect, test } from 'vitest'

import { formatDayRange } from '@utils/formatDayRange/formatDayRange'

import type {
  TDayTargets,
  TFocusSuggestion,
} from '@hooks/api/focusProgression/useFocusProgression/useFocusProgression.types'
import { toTargetDays } from '@hooks/api/focusProgression/useFocusProgression/useFocusProgression.utils'

import type { TDaySettings } from '@views/FocusProgressionView/sections/DayFit/DayFit.types'
import { toDayParts, toFits } from '@views/FocusProgressionView/sections/DayFit/DayFit.utils'
import { toDayNote } from '@views/FocusProgressionView/sections/DayTargets/DayTargets.utils'
import { toDeloadText, toWeekOptions } from '@views/FocusProgressionView/sections/LighterWeek/LighterWeek.utils'
import {
  toDismissText,
  toSuggestionText,
  toSuggestionTitle,
} from '@views/FocusProgressionView/sections/Suggestion/Suggestion.utils'

const targets: TDayTargets = {
  fridaySeconds: 18_000,
  mondaySeconds: 18_000,
  saturdaySeconds: 12_000,
  sundaySeconds: 6000,
  thursdaySeconds: 18_000,
  tuesdaySeconds: 18_000,
  wednesdaySeconds: 18_000,
}

const days = toTargetDays(targets, 'MONDAY')

const suggestion: TFocusSuggestion = {
  ...targets,
  id: 'suggestion',
  kind: 'INCREASE',
  mondaySeconds: 21_000,
  tuesdaySeconds: 21_000,
  weeklyTotalSeconds: 114_000,
  weekStart: '2027-01-11',
}

const settings: TDaySettings = {
  enabledModules: ['FOCUS', 'MEDITATION'],
  focusBreakSeconds: 600,
  focusWorkSeconds: 3000,
  meditationDurationSeconds: 1200,
}

const lastWeek = { actualSeconds: 96_000, targetSeconds: 100_800 }

const toText = (change: Partial<TFocusSuggestion>) =>
  toSuggestionText({ days, lastWeek, suggestion: { ...suggestion, ...change }, workSeconds: 3000 })

test('the days follow the first day of the week', () => {
  expect(days.at(0)).toEqual({ key: 'mondaySeconds', name: 'Monday', seconds: 18_000 })
  expect(toTargetDays(targets, 'SUNDAY').map(({ name }) => name.slice(0, 3))).toEqual([
    'Sun',
    'Mon',
    'Tue',
    'Wed',
    'Thu',
    'Fri',
    'Sat',
  ])
})

test('a suggestion names the sessions it adds or removes', () => {
  expect(toSuggestionTitle(suggestion)).toBe('Try 31 h 40 min this week?')
  expect(toDismissText({ days, suggestion })).toBe('Keep 30 h')
  expect(toText({})).toBe(
    'Last week you did 26 h 40 min of 28 h, 95% of the target. The suggestion adds one session on Monday and one on Tuesday.',
  )
  expect(toText({ kind: 'DECREASE', mondaySeconds: 12_000, tuesdaySeconds: 18_000 })).toContain(
    'The suggestion removes two sessions on Monday.',
  )
})

test('the first suggestion does not compare with a target', () => {
  const first = { ...suggestion, kind: 'START' } as const
  expect(toSuggestionTitle(first)).toBe('Start with 31 h 40 min a week?')
  expect(toDismissText({ days, suggestion: first })).toBe('Not now')
  expect(toText(first)).toBe('You have no targets yet. This is the average of your first two weeks.')
})

test('a day is intense when its target is at least the average one', () => {
  expect(toDayNote(18_000, days, 3000)).toBe('High intensity, 6 sessions')
  expect(toDayNote(12_000, days, 3000)).toBe('Low intensity, 4 sessions')
  expect(toDayNote(3000, days, 3000)).toBe('Low intensity, 1 session')
  expect(toDayNote(0, days, 3000)).toBe('No sessions')
})

test('the rest of the day is what sleep, focus, breaks and meditation leave', () => {
  const [longest, peak] = toFits({ days, peakDaySeconds: 36_000, settings })
  expect(longest).toMatchObject({
    left: 34_200,
    note: 'Sleep 8 h, Focus 5 h, Breaks 50 min, Meditation 40 min',
    title: 'Monday, 5 h',
  })
  expect(peak).toMatchObject({ left: 12_600, title: 'Long-term direction, 10 h' })
})

test('a day without breaks or meditation leaves them out, a day that is too long leaves nothing', () => {
  const withoutMeditation = { ...settings, enabledModules: ['FOCUS' as const] }
  expect(toDayParts(3000, withoutMeditation).note).toBe('Sleep 8 h, Focus 50 min')
  expect(toDayParts(57_600, settings).left).toBe(0)
  expect(toFits({ days: days.map((day) => ({ ...day, seconds: 0 })), peakDaySeconds: null, settings })).toEqual([])
})

test('the deload week is compared with the usual target', () => {
  const deloadWeek = { scheduled: true, targetSeconds: 64_800, weekStart: '2027-01-25' }
  expect(toDeloadText({ days, deloadWeek })).toBe(
    '25–31 January is planned as a deload week: 18 h, 60% of your usual target.',
  )
  expect(toDeloadText({ days, deloadWeek: { ...deloadWeek, scheduled: false } })).toContain('is suggested as')
  expect(toWeekOptions(new Date(2027, 0, 11)).slice(1, 4)).toEqual([
    { label: '18–24 January', value: '2027-01-18' },
    { label: '25–31 January', value: '2027-01-25' },
    { label: '1–7 February', value: '2027-02-01' },
  ])
})

test('a range names both months only when they differ', () => {
  expect(formatDayRange(new Date(2026, 11, 28), new Date(2027, 0, 3), 'short')).toBe('28 Dec–3 Jan')
  expect(formatDayRange(new Date(2027, 0, 11), new Date(2027, 0, 17), 'short')).toBe('11–17 Jan')
})
