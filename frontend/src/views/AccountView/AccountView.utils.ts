import type { TExportStatus } from '@hooks/useExport/useExport.types'

import { accountText } from './AccountView.consts'

const exportTexts: Record<TExportStatus, string> = {
  failed: accountText.exportFailed,
  pending: accountText.exportPending,
  saved: accountText.exportSaved,
}

export const toExportText = (status?: TExportStatus) => (status ? exportTexts[status] : accountText.exportDescription)
