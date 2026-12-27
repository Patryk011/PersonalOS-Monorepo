import type { TFormErrors } from '@hooks/useFormSubmit/useFormSubmit.types'
import type { IDayValues } from '@hooks/useOnboarding/useOnboarding.types'

import { dayStepText } from './DayStep.consts'

export const readDay = (data: FormData): IDayValues => ({
  dayEndTime: String(data.get('dayEndTime')),
  dayStartTime: String(data.get('dayStartTime')),
  lunchEndTime: String(data.get('lunchEndTime')),
  lunchStartTime: String(data.get('lunchStartTime')),
})

export const validateDay = ({
  dayEndTime,
  dayStartTime,
  lunchEndTime,
  lunchStartTime,
}: IDayValues): TFormErrors | undefined => {
  const errors: TFormErrors = {
    ...(!dayStartTime && { dayStartTime: dayStepText.timeError }),
    ...(dayEndTime <= dayStartTime && { dayEndTime: dayStepText.dayEndError }),
    ...(!dayEndTime && { dayEndTime: dayStepText.timeError }),
    ...(lunchEndTime && !lunchStartTime && { lunchStartTime: dayStepText.timeError }),
    ...(lunchStartTime && lunchEndTime <= lunchStartTime && { lunchEndTime: dayStepText.lunchEndError }),
  }
  return Object.keys(errors).length > 0 ? errors : undefined
}
