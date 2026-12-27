export interface IDeleteWorkoutDialogProps {
  isOpen: boolean
  onClose: () => void
  onDelete: () => Promise<void>
}
