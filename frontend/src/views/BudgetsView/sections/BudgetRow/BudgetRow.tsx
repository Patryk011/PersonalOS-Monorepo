import { Button } from '@atoms/Button/Button'
import { PlanBar } from '@atoms/PlanBar/PlanBar'
import { Typography } from '@atoms/Typography/Typography'

import type { IBudgetRowProps } from './BudgetRow.types'
import { toRowText } from './BudgetRow.utils'

import styles from './BudgetRow.module.scss'

export const BudgetRow = ({ budget, onEdit }: IBudgetRowProps) => {
  const { categoryName, limit, spent } = budget
  const text = toRowText(budget)
  const isOverLimit = spent.amountMinor > limit.amountMinor

  return (
    <li className={styles.budgetRow}>
      <div>
        <Typography as="p" variant="labelMd">
          {categoryName}
        </Typography>
        <Typography as="p" hasTabularNumbers tone="secondary" variant="bodySm">
          {text.left}
        </Typography>
      </div>
      {text.percent && (
        <>
          <div className={styles.bar}>
            <PlanBar
              actualPercent={(spent.amountMinor / limit.amountMinor) * 100}
              limitPercent={isOverLimit ? (limit.amountMinor / spent.amountMinor) * 100 : undefined}
              tone="finance"
            />
          </div>
          <Typography className={styles.percent} hasTabularNumbers variant="labelMd">
            {text.percent}
          </Typography>
        </>
      )}
      <Typography className={styles.spent} hasTabularNumbers tone="secondary" variant="bodyMd">
        {text.spent}
      </Typography>
      <Button className={styles.edit} icon="ellipsis" isIconOnly onClick={onEdit} variant="ghost">
        {`Options for ${categoryName}`}
      </Button>
    </li>
  )
}
