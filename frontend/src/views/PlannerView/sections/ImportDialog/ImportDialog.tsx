import { Dialog } from '@components/Dialog/Dialog'

import { importDialogText } from './ImportDialog.consts'
import type { IImportDialogProps } from './ImportDialog.types'
import { ImportForm } from './ImportForm/ImportForm'

export const ImportDialog = ({ isOpen, ...form }: IImportDialogProps) => (
  <Dialog id="import-plan" isOpen={isOpen} onClose={form.onClose} title={importDialogText.title}>
    <ImportForm {...form} />
  </Dialog>
)
