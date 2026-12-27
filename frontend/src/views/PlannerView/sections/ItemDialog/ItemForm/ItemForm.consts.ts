import type { TNewPlanItem } from '@hooks/api/planItems/usePlanner/usePlanner.types'

import type { IChoice } from '@molecules/Choices/Choices.types'

export const itemFormText = {
  cancel: 'Cancel',
  date: 'Date',
  duration: 'Duration',
  endsAt: 'Ends at',
  start: 'Start',
  title: 'Title',
  type: 'Type',
}

export const itemErrorText = {
  date: 'Choose a date',
  startTime: 'Choose a time',
  title: 'Enter a title',
}

export const longestTitle = 200

export const typeOptions: ReadonlyArray<IChoice<TNewPlanItem['type']>> = [
  { label: 'Task', value: 'TASK' },
  { label: 'Focus', value: 'FOCUS' },
  { label: 'Meditation', value: 'MEDITATION' },
  { label: 'Workout', value: 'WORKOUT' },
  { label: 'Break', value: 'BREAK' },
  { label: 'Event', value: 'EVENT' },
]
