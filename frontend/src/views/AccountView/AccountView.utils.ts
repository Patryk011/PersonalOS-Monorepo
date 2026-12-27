import type { useExport } from '@hooks/api/me/useExport/useExport'

import { accountText } from './AccountView.consts'

type TExportStatus = ReturnType<typeof useExport>['status']

const exportTexts: Record<TExportStatus, string> = {
  error: accountText.exportFailed,
  idle: accountText.exportDescription,
  pending: accountText.exportPending,
  success: accountText.exportSaved,
}

export const toExportText = (status: TExportStatus) => exportTexts[status]
