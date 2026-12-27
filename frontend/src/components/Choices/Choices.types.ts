export interface IChoice<TValue extends string> {
  label: string
  value: TValue
}

export interface IChoicesProps<TValue extends string> {
  isSegmented?: boolean
  legend: string
  name: string
  onChange: (value: TValue) => void
  options: ReadonlyArray<IChoice<TValue>>
  value: TValue
}
