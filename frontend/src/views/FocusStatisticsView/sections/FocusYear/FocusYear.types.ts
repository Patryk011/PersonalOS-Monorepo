import type { IFocusStatistics } from '@hooks/api/focus/useFocusStatistics/useFocusStatistics.types'

export type TFocusYearProps = Pick<IFocusStatistics, 'days' | 'from' | 'today'>
