import { expect, test } from 'vitest'

import type { TDayTargets, TFocusSuggestion } from '@hooks/useFocusProgression/useFocusProgression.types'
import { toTargetDays } from '@hooks/useFocusProgression/useFocusProgression.utils'

import { toDayNote } from '@views/FocusProgressionView/sections/DayTargets/DayTargets.utils'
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
