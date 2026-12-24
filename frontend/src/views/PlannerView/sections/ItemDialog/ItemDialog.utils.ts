import type { TItemEditor } from '../../PlannerView.types'
import { defaultItemSeconds } from './ItemDialog.consts'
import type { TItemDraft } from './ItemForm/ItemForm.types'

export const toItemDraft = (editor: TItemEditor, date: string, defaultStart: string): TItemDraft => {
  if (editor.kind === 'add') {
    return {
      date,
      durationSeconds: editor.task?.estimatedSeconds ?? defaultItemSeconds,
      startTime: editor.startTime ?? defaultStart,
      title: editor.task?.title ?? '',
      type: 'TASK',
    }
  }
  const { durationSeconds, startTime, title, type } = editor.item
  return { date: editor.item.date, durationSeconds, startTime, title, type }
}
