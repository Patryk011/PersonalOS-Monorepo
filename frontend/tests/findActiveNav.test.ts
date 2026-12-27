import { expect, test } from 'vitest'

import { findPage } from '@organisms/PageHeader/PageHeader.utils'
import { findActiveNav } from '@organisms/Sidebar/Sidebar.utils'

test('a path opens its module and item', () => {
  const { activeItem, activeModule } = findActiveNav('/dashboard')

  expect(activeModule?.label).toBe('Overview')
  expect(activeItem?.label).toBe('Dashboard')
})

test('an unknown path opens nothing, also while other items have no address yet', () => {
  expect(findActiveNav('/missing')).toEqual({ activeItem: undefined, activeModule: undefined })
})

test('a settings page has its own title on a phone and leads back to the list', () => {
  expect(findPage('/settings/profile')).toEqual({ backHref: '/settings', mobileTitle: 'Profile', title: 'Settings' })
  expect(findPage('/settings')).toEqual({ title: 'Settings' })
  expect(findPage('/missing')).toBeUndefined()
})

test('a page below an item keeps the item open and has its own title on a phone', () => {
  expect(findActiveNav('/fitness/workouts/log').activeItem?.label).toBe('Workouts')
  expect(findPage('/fitness/workouts/log')).toEqual({ mobileTitle: 'Log workout', title: 'Workouts' })
  expect(findPage('/fitness/workouts')).toEqual({ title: 'Workouts' })
})
