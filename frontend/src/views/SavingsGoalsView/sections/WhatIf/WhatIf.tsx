import { useState } from 'react'

import { formatAmount } from '@utils/formatAmount/formatAmount'
import { formatMoney } from '@utils/formatMoney/formatMoney'
import { readMoney } from '@utils/readMoney/readMoney'

import { toForecast, toRemainingMinor } from '@hooks/api/savingsGoals/useSavings/useSavings.utils'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { SelectField } from '@molecules/SelectField/SelectField'
import { TextField } from '@molecules/TextField/TextField'

import { Form } from '@organisms/Form/Form'

import { MonthsBar } from '../MonthsBar/MonthsBar'
import { whatIfText } from './WhatIf.consts'
import type { IWhatIfProps } from './WhatIf.types'
import { toAnswer, toSuggestedExtra } from './WhatIf.utils'

import styles from './WhatIf.module.scss'

export const WhatIf = ({ goals, onUse, startId, today }: IWhatIfProps) => {
  const [goalId, setGoalId] = useState(startId)
  const goal = goals.find(({ id }) => id === goalId)
  const [extra, setExtra] = useState(() => (goal ? toSuggestedExtra(goal) : ''))

  if (!goal) {
    return null
  }

  const { amountMinor: currentMinor, currency } = goal.monthlyPlan
  const extraMinor = readMoney(extra, currency)
  const nextMinor = currentMinor + extraMinor
  const next = extraMinor > 0 ? toForecast(goal, nextMinor, today) : undefined
  const current = toForecast(goal, currentMinor, today)
  const longest = Math.max(next?.count ?? 0, current?.count ?? 0)

  const handleSubmit = async () => {
    if (next) {
      await onUse({ id: goal.id, monthlyPlanMinor: nextMinor })
    }
  }

  return (
    <div className={styles.whatIf}>
      <Typography as="h2" variant="headingXl">
        {whatIfText.title}
      </Typography>
      <Form
        actionsLayout="start"
        isSubmitDisabled={!next}
        onSubmit={handleSubmit}
        secondaryAction={
          <Button href="/finance/savings" variant="secondary">
            {whatIfText.keep}
          </Button>
        }
        submitLabel={next ? `Use ${formatMoney(nextMinor, currency)} a month` : whatIfText.use}
      >
        {() => (
          <>
            <div className={styles.pair}>
              <SelectField
                hint={`${formatMoney(toRemainingMinor(goal), currency)} to go`}
                id="what-if-goal"
                label={whatIfText.goal}
                onChange={(event) => setGoalId(event.target.value)}
                options={goals.map(({ id, name }) => ({ label: name, value: id }))}
                value={goal.id}
              />
              <TextField
                autoComplete="off"
                hint={currentMinor > 0 ? `On top of ${formatAmount(currentMinor, currency)}` : undefined}
                id="what-if-extra"
                inputMode="decimal"
                label={`${whatIfText.extra}, ${currency}`}
                name="extra"
                onChange={(event) => setExtra(event.target.value)}
                value={extra}
              />
            </div>
            <Typography as="output" hasTabularNumbers variant="headingLg">
              {toAnswer(next, current, today)}
            </Typography>
            {next && (
              <MonthsBar
                amount={formatMoney(nextMinor, currency)}
                forecast={next}
                longest={longest}
                title={`With ${formatMoney(extraMinor, currency)} extra`}
              />
            )}
            {current && (
              <MonthsBar
                amount={formatMoney(currentMinor, currency)}
                forecast={current}
                longest={longest}
                title={whatIfText.current}
              />
            )}
          </>
        )}
      </Form>
      <Typography as="p" tone="secondary" variant="bodyMd">
        {whatIfText.note}
      </Typography>
    </div>
  )
}
