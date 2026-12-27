import { addDays } from '@utils/addDays/addDays'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { apiRequest } from '@services/api/apiRequest'

import type { TSettings } from '@providers/SessionProvider/SessionProvider.types'

import { targetDays } from './useFocusProgression.consts'
import type { IFocusProgression, ITargetDay, TDayTargets, TFocusTargets } from './useFocusProgression.types'

export const pickTargets = ({
  fridaySeconds,
  mondaySeconds,
  saturdaySeconds,
  sundaySeconds,
  thursdaySeconds,
  tuesdaySeconds,
  wednesdaySeconds,
}: TDayTargets): TDayTargets => ({
  fridaySeconds,
  mondaySeconds,
  saturdaySeconds,
  sundaySeconds,
  thursdaySeconds,
  tuesdaySeconds,
  wednesdaySeconds,
})

const loadUsualTargets = async (deloadWeek: IFocusProgression['deloadWeek']): Promise<TFocusTargets> => {
  const targets = await apiRequest('get', '/api/v1/focus/targets')
  if (!targets.deloadWeek || !deloadWeek) {
    return targets
  }
  const weekAfter = addDays(new Date(`${deloadWeek.weekStart}T00:00`), 7)
  return apiRequest('get', '/api/v1/focus/targets', { date: toIsoDay(weekAfter) })
}

export const loadFocusProgression = async (): Promise<IFocusProgression> => {
  const progression = await apiRequest('get', '/api/v1/focus/progression')
  const targets = await loadUsualTargets(progression.deloadWeek)
  return { ...progression, suggestionBase: targets, targets }
}

export const saveFocusTargets = ({ peakDaySeconds, ...targets }: TFocusTargets) =>
  apiRequest('put', '/api/v1/focus/targets', { ...pickTargets(targets), peakDaySeconds })

export const toTargetDays = (
  targets: TDayTargets,
  weekStartsOn: TSettings['weekStartsOn'],
): ReadonlyArray<ITargetDay> => {
  const days = targetDays.map(({ key, name }) => ({ key, name, seconds: targets[key] }))
  return weekStartsOn === 'SUNDAY' ? [...days.slice(-1), ...days.slice(0, -1)] : days
}
