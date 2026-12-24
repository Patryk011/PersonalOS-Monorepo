import { expect, test } from 'vitest'

import { toDueText, toMeditationMarks } from '@views/DashboardView/sections/DaySummary/DaySummary.utils'

test.each([
  [-2, 'Planned, 2 days late'],
  [-1, 'Planned, 1 day late'],
  [0, 'Planned, due today'],
  [1, 'Planned, due tomorrow'],
  [2, 'Planned, due in 2 days'],
])('%i days until the due date reads as %s', (days, text) => {
  expect(toDueText(days)).toBe(text)
})

test('a meditation with no time and no entry is left out', () => {
  const marks = toMeditationMarks({
    actualSeconds: 1200,
    evening: { actualSeconds: null, plannedTime: null, status: 'PLANNED' },
    morning: { actualSeconds: 1200, plannedTime: '07:00', status: 'DONE' },
    plannedSeconds: 1200,
  })
  expect(marks).toEqual([{ children: 'Morning, actual 20 min', kind: 'actual' }])
})
