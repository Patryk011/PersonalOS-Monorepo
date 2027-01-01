import { toWeekdays } from '@utils/toWeekdays/toWeekdays'

import { useModules } from '@hooks/useModules/useModules'

import { Checkbox } from '@atoms/Checkbox/Checkbox'
import { Icon } from '@atoms/Icon/Icon'
import { Typography } from '@atoms/Typography/Typography'

import { SelectField } from '@molecules/SelectField/SelectField'
import { TextField } from '@molecules/TextField/TextField'

import { Form } from '@organisms/Form/Form'

import { habitFormText, habitSources, longestHabitName } from './HabitForm.consts'
import type { IHabitFormProps } from './HabitForm.types'
import { readHabit, validateHabit } from './HabitForm.utils'

import styles from './HabitForm.module.scss'

export const HabitForm = ({ habit, onSave, secondaryAction, submitLabel, weekStartsOn }: IHabitFormProps) => {
  const { isEnabled } = useModules()

  const formId = habit?.id ?? 'new'

  const handleSubmit = async (data: FormData) => {
    const values = readHabit(data, habit)
    const errors = validateHabit(values)
    if (errors) {
      return errors
    }
    await onSave(values)
  }

  return (
    <Form actionsLayout="dialog" onSubmit={handleSubmit} secondaryAction={secondaryAction} submitLabel={submitLabel}>
      {(errors) => (
        <>
          <TextField
            autoComplete="off"
            defaultValue={habit?.name}
            error={errors.name}
            id={`habit-name-${formId}`}
            label={habitFormText.name}
            maxLength={longestHabitName}
            name="name"
          />
          <fieldset
            aria-describedby={errors.scheduledDays ? `habit-days-error-${formId}` : undefined}
            aria-label={habitFormText.days}
            className={styles.days}
          >
            <Typography aria-hidden="true" as="p" variant="labelMd">
              {habitFormText.days}
            </Typography>
            <div className={styles.week}>
              {toWeekdays(weekStartsOn).map(({ dayOfWeek, long, short }) => (
                <label className={styles.day} htmlFor={`habit-day-${dayOfWeek}-${formId}`} key={dayOfWeek}>
                  <Checkbox
                    aria-invalid={errors.scheduledDays ? true : undefined}
                    aria-label={long}
                    defaultChecked={!habit || habit.scheduledDays.includes(dayOfWeek)}
                    id={`habit-day-${dayOfWeek}-${formId}`}
                    name="days"
                    value={dayOfWeek}
                  />
                  <Typography tone="secondary" variant="labelSm">
                    {short}
                  </Typography>
                </label>
              ))}
            </div>
            {errors.scheduledDays && (
              <Typography as="p" className={styles.error} id={`habit-days-error-${formId}`} variant="bodySm">
                <Icon name="circle-alert" size="sm" />
                {errors.scheduledDays}
              </Typography>
            )}
          </fieldset>
          {!habit && (
            <SelectField
              id="habit-source"
              label={habitFormText.source}
              name="source"
              options={habitSources.filter(({ module }) => isEnabled(module))}
            />
          )}
        </>
      )}
    </Form>
  )
}
