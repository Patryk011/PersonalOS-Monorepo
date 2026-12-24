import type { IChoice } from '@components/Choices/Choices.types'

import type { TImportPeriod, TPlanColumn } from './ImportForm.types'

export const importFormText = {
  cancel: 'Cancel',
  done: 'Done',
  example: 'Download an example file',
  file: 'Excel file (.xlsx)',
  fileHint: 'Columns in the first sheet: Date, Start, End, Title, Type, Details.',
  period: 'Period',
  replace: 'Replace what is already planned in this period',
  submit: 'Import',
}

export const importErrorText = {
  columns: 'The first sheet needs a row with the column names Date, Start, End and Title.',
  file: 'We could not read this file. Save it as an Excel workbook (.xlsx) and choose it again.',
  fileMissing: 'Choose a file',
  nothing: 'There is nothing to import for this period.',
  tooLong: 'One import can hold up to 5000 items. Choose a shorter period.',
}

export const rowProblemText = {
  date: 'enter a date, for example 2027-01-13',
  details: 'keep the details to 255 characters',
  end: 'enter the end as a time, for example 10:30',
  length: 'plan at least 5 minutes',
  start: 'enter the start as a time, for example 09:00',
  title: 'enter a title of up to 200 characters',
  type: 'use Task, Focus, Meditation, Workout, Break or Event as the type',
}

export const exampleHref = '/plan-example.xlsx'

export const longestDetail = 255

export const mostItems = 5000

export const shownProblems = 5

export const planColumns: ReadonlyArray<TPlanColumn> = ['date', 'start', 'end', 'title', 'type', 'details']

export const periodOptions: ReadonlyArray<IChoice<TImportPeriod>> = [
  { label: 'Day', value: 'day' },
  { label: 'Week', value: 'week' },
  { label: 'Month', value: 'month' },
  { label: 'Year', value: 'year' },
]
