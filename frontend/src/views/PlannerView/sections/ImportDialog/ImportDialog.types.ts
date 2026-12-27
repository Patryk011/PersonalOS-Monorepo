import type { TSchemas } from '@api/api.types'

import type { TNewPlanImport, TPlanImportResult } from '@hooks/api/planItems/usePlanner/usePlanner.types'

export interface IImportFormProps {
  day: Date
  onClose: () => void
  onImport: (plan: TNewPlanImport) => Promise<TPlanImportResult>
  weekStartsOn: TSchemas['WeekStartDay']
}

export interface IImportDialogProps extends IImportFormProps {
  isOpen: boolean
}
