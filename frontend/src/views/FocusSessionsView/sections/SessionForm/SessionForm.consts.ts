import type { TPlanItem } from '@hooks/api/focusSessions/useFocusSessions/useFocusSessions.types'

export const sessionFormText = {
  add: 'Add session',
  cancel: 'Cancel',
  date: 'Date',
  delete: 'Delete session',
  length: 'Actual length',
  noTask: 'No task',
  note: 'Note',
  save: 'Save changes',
  start: 'Start',
  task: 'Task',
}

export const sessionErrorText = {
  date: 'Choose a date',
  future: 'The session has to end before now',
  startTime: 'Choose a time',
}

export const noLinkId = ''

export const longestNote = 1000

export const linkableTypes: ReadonlyArray<TPlanItem['type']> = ['EVENT', 'FOCUS', 'TASK']
