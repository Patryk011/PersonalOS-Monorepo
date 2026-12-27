import type { IDeleteWorkoutDialogMessages } from './DeleteWorkoutDialog.types'

export const deleteWorkoutDialogMessages: Required<NonNullable<IDeleteWorkoutDialogMessages['messages']>> = {
  cancel: 'Cancel',
  description: 'Its sets and time will be removed from your totals and progress. This cannot be undone.',
  submit: 'Delete',
  title: 'Delete this workout?',
}
