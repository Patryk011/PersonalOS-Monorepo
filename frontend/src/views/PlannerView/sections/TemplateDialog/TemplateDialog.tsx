import { Dialog } from '@components/Dialog/Dialog'

import { templateDialogText } from './TemplateDialog.consts'
import type { ITemplateDialogProps } from './TemplateDialog.types'
import { Templates } from './Templates/Templates'

export const TemplateDialog = ({ isOpen, items, onApply, onClose }: ITemplateDialogProps) => (
  <Dialog id="day-template" isOpen={isOpen} onClose={onClose} title={templateDialogText.title}>
    <Templates items={items} onApply={onApply} onClose={onClose} />
  </Dialog>
)
