import type { TSchemas } from '@services/api/api.types'

import type { ITemplateFormProps } from '../../TemplateDialog.types'

export interface IApplyTemplateFormProps extends Pick<ITemplateFormProps, 'onApply' | 'onClose'> {
  isDayPlanned: boolean
  templates: ReadonlyArray<TSchemas['DayTemplateResponse']>
}
