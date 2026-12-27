import { useState } from 'react'

import { formatMoney } from '@utils/formatMoney/formatMoney'

import { Button } from '@atoms/Button/Button'
import { PlanBar } from '@atoms/PlanBar/PlanBar'
import { PlanMark } from '@atoms/PlanMark/PlanMark'
import { Typography } from '@atoms/Typography/Typography'

import { goalCardText, shownContributions } from './GoalCard.consts'
import type { IGoalCardProps } from './GoalCard.types'
import { toGoalText, toLongDay, toSavedPercent } from './GoalCard.utils'

import styles from './GoalCard.module.scss'

export const GoalCard = ({ goal, onAddContribution, onChooseContribution, onEdit, today }: IGoalCardProps) => {
  const [isExpanded, setIsExpanded] = useState(false)

  const { contributions, id, name, savedAmount } = goal
  const shown = isExpanded ? contributions : contributions.slice(0, shownContributions)

  return (
    <section aria-labelledby={`goal-${id}`} className={styles.goalCard}>
      <div className={styles.header}>
        <Typography as="h2" id={`goal-${id}`} variant="headingLg">
          {name}
        </Typography>
        <div className={styles.actions}>
          <Button icon="plus" onClick={onAddContribution} variant="secondary">
            {goalCardText.addContribution}
          </Button>
          <Button icon="ellipsis" isIconOnly onClick={onEdit} variant="ghost">
            {`Options for ${name}`}
          </Button>
        </div>
      </div>
      <Typography as="p" hasTabularNumbers variant="headingXl">
        {formatMoney(savedAmount.amountMinor, savedAmount.currency)}
      </Typography>
      <Typography as="p" className={styles.text} hasTabularNumbers tone="secondary" variant="bodyMd">
        {toGoalText(goal, today)}
      </Typography>
      <PlanBar actualPercent={toSavedPercent(goal)} size="lg" tone="finance" />
      <Typography as="h3" className={styles.subtitle} variant="labelMd">
        {goalCardText.contributions}
      </Typography>
      {contributions.length === 0 && (
        <Typography as="p" tone="secondary" variant="bodyMd">
          {goalCardText.noContributions}
        </Typography>
      )}
      <ul>
        {shown.map((contribution) => {
          const { amount, confirmed, date } = contribution
          const day = toLongDay(date)

          return (
            <li className={styles.contribution} key={contribution.id}>
              <Typography hasTabularNumbers variant="bodyMd">
                {day}
              </Typography>
              <span className={styles.mark}>
                <PlanMark kind={confirmed ? 'actual' : 'planned'} tone="finance">
                  {confirmed ? goalCardText.confirmed : goalCardText.planned}
                </PlanMark>
              </span>
              <Typography className={styles.amount} hasTabularNumbers variant="labelMd">
                {formatMoney(amount.amountMinor, amount.currency)}
              </Typography>
              <Button
                className={styles.action}
                icon={confirmed ? 'trash-2' : 'check'}
                isIconOnly
                onClick={() => onChooseContribution(contribution)}
                variant="ghost"
              >
                {`${confirmed ? 'Delete' : 'Confirm'} the contribution of ${day}`}
              </Button>
            </li>
          )
        })}
      </ul>
      {contributions.length > shownContributions && (
        <Button className={styles.more} onClick={() => setIsExpanded(!isExpanded)} variant="ghost">
          {isExpanded ? goalCardText.showLess : `Show all ${contributions.length} contributions`}
        </Button>
      )}
    </section>
  )
}
