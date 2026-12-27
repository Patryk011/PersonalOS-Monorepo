import { useModules } from '@hooks/useModules/useModules'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { ColumnChart } from '@components/ColumnChart/ColumnChart'
import { FactList } from '@components/FactList/FactList'
import { PlanLegend } from '@components/PlanLegend/PlanLegend'
import { Section } from '@components/Section/Section'

import { weekNumbersText } from './WeekNumbers.consts'
import type { IWeekNumbersProps } from './WeekNumbers.types'
import { toFocusColumns, toFocusText, toOtherFacts } from './WeekNumbers.utils'

import styles from './WeekNumbers.module.scss'

export const WeekNumbers = ({ onContinue, review }: IWeekNumbersProps) => {
  const { isEnabled } = useModules()

  const facts = toOtherFacts(review, isEnabled)

  return (
    <div className={styles.weekNumbers}>
      {isEnabled('FOCUS') && (
        <Section aside={<PlanLegend />} id="focus-week" title={weekNumbersText.focus}>
          <Typography as="p" className={styles.summary} hasTabularNumbers tone="secondary" variant="bodyMd">
            {toFocusText(review)}
          </Typography>
          <ColumnChart columns={toFocusColumns(review)} tone="focus" />
        </Section>
      )}
      {facts.length > 0 && (
        <Section id="other-numbers" title={weekNumbersText.others}>
          <FactList facts={facts} />
        </Section>
      )}
      <Button onClick={onContinue}>{weekNumbersText.next}</Button>
    </div>
  )
}
