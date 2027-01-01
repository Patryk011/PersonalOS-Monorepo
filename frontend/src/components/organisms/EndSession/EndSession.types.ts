export interface IEndSessionProps {
  className?: string
  elapsedSeconds: number
  onDiscard: () => void
  onSave: () => void
  plannedSeconds: number
}
