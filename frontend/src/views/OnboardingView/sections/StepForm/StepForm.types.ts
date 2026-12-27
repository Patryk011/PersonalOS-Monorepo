import type { IFormProps } from '@components/Form/Form.types'

export interface IStepFormProps extends Pick<IFormProps, 'children' | 'onSubmit' | 'submitLabel'> {
  intro: string
  onSkip: () => void
  title: string
}
