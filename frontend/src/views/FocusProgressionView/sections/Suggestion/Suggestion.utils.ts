import { formatDuration } from '@utils/formatDuration/formatDuration'

import { countNames, suggestionText } from './Suggestion.consts'
import type { ISuggestionInput } from './Suggestion.types'

const listFormat = new Intl.ListFormat('en-GB')

const toChangeText = ({ days, suggestion, workSeconds }: Omit<ISuggestionInput, 'lastWeek'>) => {
  const changes = days
    .map(({ key, name, seconds }) => ({
      count: Math.ceil(Math.abs(suggestion[key] - seconds) / workSeconds),
      name,
    }))
    .filter(({ count }) => count > 0)
    .map(({ count, name }, index) => {
      const sessions = count === 1 ? ' session' : ' sessions'
      return `${countNames[count - 1] ?? count}${index === 0 ? sessions : ''} on ${name}`
    })
  return `The suggestion ${suggestion.kind === 'INCREASE' ? 'adds' : 'removes'} ${listFormat.format(changes)}.`
}

export const toSuggestionText = ({ lastWeek, ...input }: ISuggestionInput) => {
  if (input.suggestion.kind === 'START') {
    return suggestionText.start
  }
  const { actualSeconds, targetSeconds } = lastWeek
  const percent = Math.round((actualSeconds / (targetSeconds || 1)) * 100)
  const result = `Last week you did ${formatDuration(actualSeconds)} of ${formatDuration(targetSeconds)}, ${percent}% of the target.`
  return `${result} ${toChangeText(input)}`
}

export const toSuggestionTitle = ({ kind, weeklyTotalSeconds }: ISuggestionInput['suggestion']) =>
  kind === 'START'
    ? `Start with ${formatDuration(weeklyTotalSeconds)} a week?`
    : `Try ${formatDuration(weeklyTotalSeconds)} this week?`

export const toDismissText = ({ days, suggestion }: Pick<ISuggestionInput, 'days' | 'suggestion'>) =>
  suggestion.kind === 'START'
    ? suggestionText.dismissStart
    : `Keep ${formatDuration(days.reduce((sum, { seconds }) => sum + seconds, 0))}`
