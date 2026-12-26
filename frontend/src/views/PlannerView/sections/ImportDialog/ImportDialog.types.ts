import type { TSchemas } from '@services/api/api.types'

import type { TNewPlanImport, TPlanImportResult } from '@hooks/usePlanner/usePlanner.types'

export interface IImportFormProps {
  day: Date
  onClose: () => void
  onImport: (plan: TNewPlanImport) => Promise<TPlanImportResult>
  weekStartsOn: TSchemas['WeekStartDay']
}

export interface IImportDialogProps extends IImportFormProps {
  isOpen: boolean
}
