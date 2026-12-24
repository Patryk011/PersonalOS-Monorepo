export interface ISaveTemplateFormProps {
  onClose: () => void
  onSave: (name: string) => Promise<void>
}
