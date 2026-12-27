import { defaultItemSeconds } from '@hooks/api/planItems/usePlanner/usePlanner.consts'

import type { TItemEditor } from '../../PlannerView.types'
import type { TItemDraft } from './ItemForm/ItemForm.types'

export const toItemDraft = (editor: TItemEditor, date: string, defaultStart: string): TItemDraft => {
  if (editor.kind === 'add') {
    return {
      date,
      durationSeconds: editor.task?.estimatedSeconds ?? defaultItemSeconds,
      startTime: defaultStart,
      title: editor.task?.title ?? '',
      type: 'TASK',
    }
  }
  const { durationSeconds, startTime, title, type } = editor.item
  return { date: editor.item.date, durationSeconds, startTime, title, type }
}
