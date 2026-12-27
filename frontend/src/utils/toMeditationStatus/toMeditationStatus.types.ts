export interface IMeditationState {
  isRunning: boolean
  kind: 'actual' | 'planned' | 'skipped'
  startTime: string
}
