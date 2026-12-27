import { readNumber } from '@utils/readNumber/readNumber'

import type { TFormErrors } from '@hooks/useFormSubmit/useFormSubmit.types'

import { largest, setCardText } from './SetCard.consts'

export const readSet = (data: FormData, isBodyweight: boolean) => {
  const [reps = Number.NaN, weight = Number.NaN] = ['reps', 'weightKg'].map((name) =>
    readNumber(String(data.get(name) ?? '')),
  )
  const isRepsValid = Number.isInteger(reps) && reps <= largest
  const errors: TFormErrors = {
    ...(!isRepsValid && { reps: setCardText.repsError }),
    ...(!isBodyweight && !(weight <= largest) && { weightKg: setCardText.weightError }),
  }
  return {
    errors: Object.keys(errors).length > 0 ? errors : undefined,
    values: { reps, weightKg: isBodyweight ? null : weight },
  }
}
