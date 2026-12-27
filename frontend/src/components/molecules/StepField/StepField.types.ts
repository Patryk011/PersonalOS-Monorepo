export interface IStepFieldMessages {
  messages?: {
    decrease?: string
    increase?: string
  }
}

export interface IStepFieldProps extends IStepFieldMessages {
  error?: string
  firstValue: number
  id: string
  label: string
  max: number
  name: string
  step: number
  unit?: string
}
