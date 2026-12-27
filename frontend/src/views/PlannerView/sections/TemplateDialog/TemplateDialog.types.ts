import type { TApplyDayTemplateParams } from '@api/dayTemplates/dayTemplates.api.types'

import type { TPlanItem } from '@hooks/api/planItems/usePlanner/usePlanner.types'

export interface ITemplateFormProps {
  items: ReadonlyArray<TPlanItem>
  onApply: (template: Omit<TApplyDayTemplateParams, 'date'>) => Promise<unknown>
  onClose: () => void
}

export interface ITemplateDialogProps extends ITemplateFormProps {
  isOpen: boolean
}
