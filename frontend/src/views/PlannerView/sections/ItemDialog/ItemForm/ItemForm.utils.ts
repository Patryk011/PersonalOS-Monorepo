import { toMinutes } from '@utils/toMinutes/toMinutes'
import { toTime } from '@utils/toTime/toTime'

import type { TFormErrors } from '@hooks/useFormSubmit/useFormSubmit.types'

import { itemErrorText } from './ItemForm.consts'
import type { TItemDraft } from './ItemForm.types'

export const toEndTime = ({ durationSeconds, startTime }: Pick<TItemDraft, 'durationSeconds' | 'startTime'>) =>
  toTime(toMinutes(startTime) + durationSeconds / 60)

export const validateItem = ({ date, startTime, title }: Pick<TItemDraft, 'date' | 'startTime' | 'title'>) => {
  const errors: TFormErrors = {
    ...(!date && { date: itemErrorText.date }),
    ...(!startTime && { startTime: itemErrorText.startTime }),
    ...(!title.trim() && { title: itemErrorText.title }),
  }
  return Object.keys(errors).length > 0 ? errors : undefined
}
