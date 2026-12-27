import { Dialog } from '@molecules/Dialog/Dialog'

import { submitByEditor, titleByEditor } from './ItemDialog.consts'
import type { IItemDialogProps } from './ItemDialog.types'
import { toItemDraft } from './ItemDialog.utils'
import { ItemForm } from './ItemForm/ItemForm'
import type { TItemDraft } from './ItemForm/ItemForm.types'

export const ItemDialog = ({ date, defaultStart, editor, onAdd, onChange, onClose }: IItemDialogProps) => {
  const handleSave = (draft: TItemDraft) =>
    editor?.kind === 'add'
      ? onAdd({ ...draft, taskId: editor.task?.id })
      : onChange({ ...draft, id: editor?.item.id ?? '' })

  return (
    <Dialog id="plan-item" isOpen={editor !== undefined} onClose={onClose} title={titleByEditor[editor?.kind ?? 'add']}>
      {editor && (
        <ItemForm
          initialDraft={toItemDraft(editor, date, defaultStart)}
          kind={editor.kind}
          onClose={onClose}
          onSave={handleSave}
          submitLabel={submitByEditor[editor.kind]}
        />
      )}
    </Dialog>
  )
}
