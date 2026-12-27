import { expect, test } from 'vitest'

import type { TPlanItem } from '@hooks/api/planItems/usePlanner/usePlanner.types'

import { toDropMinute } from '@views/PlannerView/sections/DayGrid/DayGrid.utils'
import { toTemplateItems } from '@views/PlannerView/sections/TemplateDialog/Templates/Templates.utils'

test('a dropped task lands on a quarter of an hour inside the day', () => {
  const lane = { height: 960, top: 100 }
  expect(toDropMinute(100 + 8 * 60 + 40, lane, 16)).toBe(8 * 60 + 30)
  expect(toDropMinute(20, lane, 16)).toBe(0)
  expect(toDropMinute(5000, lane, 16)).toBe(15 * 60 + 45)
})

test('a template keeps the plan of the day, without what was skipped or done', () => {
  const lunch: TPlanItem = {
    actualSeconds: 1200,
    date: '2027-01-13',
    detail: null,
    durationSeconds: 3600,
    endTime: '13:00',
    id: 'lunch',
    startTime: '12:00',
    status: 'DONE',
    taskId: null,
    title: 'Lunch break',
    type: 'BREAK',
  }
  expect(toTemplateItems([lunch, { ...lunch, id: 'walk', status: 'SKIPPED' }])).toEqual([
    { detail: null, durationSeconds: 3600, startTime: '12:00', title: 'Lunch break', type: 'BREAK' },
  ])
})
