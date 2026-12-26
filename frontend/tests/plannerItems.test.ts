import { expect, test } from 'vitest'

import { toItemActions } from '@views/PlannerView/sections/DayGrid/PlannedItem/ItemMenu/ItemMenu.utils'
import { toNextQuarter } from '@views/PlannerView/sections/DayPlan/DayPlan.utils'
import { toEndTime, validateItem } from '@views/PlannerView/sections/ItemDialog/ItemForm/ItemForm.utils'

const findSkip = (status: 'PLANNED' | 'SKIPPED', isToday: boolean) =>
  toItemActions({ durationSeconds: 2700, status }, isToday).find(({ action }) => action === 'skip')?.label

test('a new item starts at the next quarter of an hour, but still today', () => {
  expect(toNextQuarter('11:18')).toBe('11:30')
  expect(toNextQuarter('11:30')).toBe('11:30')
  expect(toNextQuarter('23:50')).toBe('23:45')
})

test('the end time goes past midnight', () => {
  expect(toEndTime({ durationSeconds: 1200, startTime: '16:00' })).toBe('16:20')
  expect(toEndTime({ durationSeconds: 5400, startTime: '23:15' })).toBe('00:45')
})

test('an item needs a title, a date and a time', () => {
  const draft = { date: '2027-01-13', startTime: '16:00', title: 'Lunch' }
  expect(validateItem(draft)).toBeUndefined()
  expect(validateItem({ date: '', startTime: '', title: '  ' })).toEqual({
    date: 'Choose a date',
    startTime: 'Choose a time',
    title: 'Enter a title',
  })
})

test('a skipped item can be planned again', () => {
  expect(findSkip('PLANNED', true)).toBe('Skip today')
  expect(findSkip('PLANNED', false)).toBe('Skip this day')
  expect(findSkip('SKIPPED', true)).toBe('Plan again')
})
