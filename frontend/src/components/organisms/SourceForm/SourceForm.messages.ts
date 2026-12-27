import type { ISourceFormMessages } from './SourceForm.types'

export const sourceFormMessages: Required<NonNullable<ISourceFormMessages['messages']>> = {
  amount: 'Amount',
  amountError: 'Enter an amount above 0',
  category: 'Category, optional',
  day: 'Day of the month',
  dayError: 'Enter a day from 1 to 31',
  dayHint: 'A shorter month uses its last day',
  name: 'Name',
  nameError: 'Enter a name',
  noCategory: 'No category',
  note: 'Note, optional',
}
