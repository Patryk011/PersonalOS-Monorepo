import { useModules } from '@hooks/useModules/useModules'

import { Checkbox } from '@atoms/Checkbox/Checkbox'
import { Typography } from '@atoms/Typography/Typography'

import { PlanLegend } from '@components/PlanLegend/PlanLegend'

import { calendarFilters, calendarFiltersText } from './CalendarFilters.consts'
import type { ICalendarFiltersProps } from './CalendarFilters.types'
import { isShown, toggleTypes } from './CalendarFilters.utils'

import styles from './CalendarFilters.module.scss'

export const CalendarFilters = ({ hiddenTypes, onChange }: ICalendarFiltersProps) => {
  const { isEnabled } = useModules()

  return (
    <div className={styles.calendarFilters}>
      <fieldset aria-label={calendarFiltersText.title} className={styles.filters}>
        {calendarFilters
          .filter(({ module }) => isEnabled(module))
          .map(({ label, types }) => (
            <label className={styles.filter} htmlFor={`filter-${label}`} key={label}>
              <Checkbox
                checked={isShown(types, hiddenTypes)}
                id={`filter-${label}`}
                onChange={() => onChange(toggleTypes(types, hiddenTypes))}
              />
              <Typography variant="labelMd">{label}</Typography>
            </label>
          ))}
      </fieldset>
      <PlanLegend />
    </div>
  )
}
