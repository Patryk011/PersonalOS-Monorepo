export interface IAlarmMessage {
  body: string
  notes: ReadonlyArray<INote>
  path: string
  title: string
}

export interface INote {
  frequency: number
  seconds: number
  startsAfter: number
  volume: number
}
