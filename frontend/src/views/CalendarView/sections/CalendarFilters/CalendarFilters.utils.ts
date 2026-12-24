import type { TItemTypes } from '../../CalendarView.types'

export const isShown = (types: TItemTypes, hiddenTypes: TItemTypes) => !types.some((type) => hiddenTypes.includes(type))

export const toggleTypes = (types: TItemTypes, hiddenTypes: TItemTypes): TItemTypes =>
  isShown(types, hiddenTypes) ? [...hiddenTypes, ...types] : hiddenTypes.filter((type) => !types.includes(type))
