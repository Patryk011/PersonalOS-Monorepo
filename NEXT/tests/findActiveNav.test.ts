import { expect, test } from 'vitest'

import { findActiveNav } from '@components/AppShell/AppShell.utils'

test('a path opens its module and item', () => {
  const { activeItem, activeModule } = findActiveNav('/dashboard')

  expect(activeModule?.label).toBe('Overview')
  expect(activeItem?.label).toBe('Dashboard')
})

test('an unknown path opens nothing, also while other items have no address yet', () => {
  expect(findActiveNav('/missing')).toEqual({ activeItem: undefined, activeModule: undefined })
})
