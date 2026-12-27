import type { IFormProps } from '@organisms/Form/Form.types'

export interface IStepFormProps extends Pick<IFormProps, 'children' | 'onSubmit' | 'submitLabel'> {
  intro: string
  onSkip: () => void
  title: string
}
