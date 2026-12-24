import { expect, test } from 'vitest'

import { toDurationOptions } from '@utils/toDurationOptions/toDurationOptions'

import { toTimezoneOptions } from '@views/PreferencesView/PreferencesView.utils'

test('a length saved elsewhere stays on the list, in order', () => {
  expect(toDurationOptions([5, 10], 420).map(({ label }) => label)).toEqual(['5 min', '7 min', '10 min'])
  expect(toDurationOptions([5, 10], 600)).toHaveLength(2)
})

test('the saved time zone is on the list once', () => {
  expect(toTimezoneOptions('Europe/Warsaw').filter(({ value }) => value === 'Europe/Warsaw')).toHaveLength(1)
  expect(toTimezoneOptions('Etc/UTC')).toContainEqual({ label: 'Etc/UTC', value: 'Etc/UTC' })
})
