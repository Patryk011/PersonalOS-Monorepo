import { Button } from '@atoms/Button/Button'
import { TextLink } from '@atoms/TextLink/TextLink'
import { Typography } from '@atoms/Typography/Typography'

import { MoneyBar } from '@molecules/MoneyBar/MoneyBar'
import { Section } from '@molecules/Section/Section'

import { goalProgressText } from './GoalProgress.consts'
import type { IGoalProgressProps } from './GoalProgress.types'
import { toMonthNote } from './GoalProgress.utils'

import styles from './GoalProgress.module.scss'

export const GoalProgress = ({ goals, month }: IGoalProgressProps) => (
  <Section
    aside={
      goals.length > 0 && (
        <Button href="/finance/savings" isSmall variant="secondary">
          {goalProgressText.all}
        </Button>
      )
    }
    id="savings-goals"
    title={goalProgressText.title}
  >
    {goals.length === 0 && (
      <>
        <Typography as="p" tone="secondary" variant="bodyMd">
          {goalProgressText.empty}
        </Typography>
        <TextLink href="/finance/savings">{goalProgressText.add}</TextLink>
      </>
    )}
    <ul>
      {goals.map((goal) => (
        <li className={styles.goal} key={goal.id}>
          <div className={styles.name}>
            <Typography as="h3" variant="labelMd">
              {goal.name}
            </Typography>
            <Typography hasTabularNumbers tone="secondary" variant="bodyMd">
              {`${Math.round((goal.savedAmount.amountMinor / goal.targetAmount.amountMinor) * 100)}%`}
            </Typography>
          </div>
          <MoneyBar actual={goal.savedAmount} planned={goal.targetAmount} />
          <Typography as="p" hasTabularNumbers tone="secondary" variant="bodySm">
            {toMonthNote(goal, month)}
          </Typography>
        </li>
      ))}
    </ul>
  </Section>
)
