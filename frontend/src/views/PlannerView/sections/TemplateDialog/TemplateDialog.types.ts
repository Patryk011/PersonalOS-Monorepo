import type { TPlanItem } from '@hooks/usePlanner/usePlanner.types'

export interface ITemplateFormProps {
  items: ReadonlyArray<TPlanItem>
  onApply: (templateId: string, isReplacing: boolean) => Promise<void>
  onClose: () => void
}

export interface ITemplateDialogProps extends ITemplateFormProps {
  isOpen: boolean
}
