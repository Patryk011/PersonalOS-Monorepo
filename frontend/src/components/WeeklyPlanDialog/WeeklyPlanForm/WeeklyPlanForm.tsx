import { useState } from 'react'

import type { TTrainingDay } from '@hooks/useWorkoutLog/useWorkoutLog.types'

import { Button } from '@ui/Button/Button'
import { Checkbox } from '@ui/Checkbox/Checkbox'
import { TextField } from '@ui/TextField/TextField'
import { Typography } from '@ui/Typography/Typography'

import { Form } from '../../Form/Form'
import { SelectField } from '../../SelectField/SelectField'
import { weeklyPlanDialogMessages } from '../WeeklyPlanDialog.messages'
import type { TWeeklyPlanFormProps } from '../WeeklyPlanDialog.types'
import { toDayName, toWeekDraft, validateWeek } from '../WeeklyPlanDialog.utils'
import { longestName } from './WeeklyPlanForm.consts'

import styles from './WeeklyPlanForm.module.scss'

export const WeeklyPlanForm = ({ messages, onClose, onSave, plan, weekStartsOn }: TWeeklyPlanFormProps) => {
  const [days, setDays] = useState(() => toWeekDraft({ plan, weekStartsOn }))

  const text = { ...weeklyPlanDialogMessages, ...messages }

  const change = (dayOfWeek: number, values: Partial<TTrainingDay>) =>
    setDays(days.map((day) => (day.dayOfWeek === dayOfWeek ? { ...day, ...values } : day)))

  const handleSubmit = async () => {
    const errors = validateWeek(days, text.nameError)
    if (errors) {
      return errors
    }
    await onSave(days.map((day) => ({ ...day, workoutTitle: day.workoutTitle?.trim() ?? null })))
    onClose()
  }

  return (
    <Form
      actionsLayout="dialog"
      onSubmit={handleSubmit}
      secondaryAction={
        <Button onClick={onClose} variant="secondary">
          {text.cancel}
        </Button>
      }
      submitLabel={text.save}
    >
      {(errors) => (
        <ul>
          {days.map(({ dayOfWeek, kind, plannedTime, recoveryDay, workoutTitle }) => {
            const name = toDayName(dayOfWeek)

            return (
              <li className={styles.day} key={dayOfWeek}>
                <div className={styles.check}>
                  <Checkbox
                    checked={!recoveryDay}
                    id={`plan-day-${dayOfWeek}`}
                    onChange={() => change(dayOfWeek, { recoveryDay: !recoveryDay })}
                  />
                  <Typography as="label" htmlFor={`plan-day-${dayOfWeek}`} variant="labelMd">
                    {name}
                  </Typography>
                </div>
                {!recoveryDay && (
                  <fieldset aria-label={name} className={styles.fields}>
                    <TextField
                      autoComplete="off"
                      className={styles.name}
                      error={errors[`name-${dayOfWeek}`]}
                      id={`plan-name-${dayOfWeek}`}
                      label={text.name}
                      maxLength={longestName}
                      name={`name-${dayOfWeek}`}
                      onChange={(event) => change(dayOfWeek, { workoutTitle: event.target.value })}
                      value={workoutTitle ?? ''}
                    />
                    <SelectField
                      id={`plan-type-${dayOfWeek}`}
                      label={text.type}
                      onChange={(event) =>
                        change(dayOfWeek, { kind: event.target.value === 'OTHER' ? 'OTHER' : 'STRENGTH' })
                      }
                      options={[
                        { label: text.gym, value: 'STRENGTH' },
                        { label: text.other, value: 'OTHER' },
                      ]}
                      value={kind}
                    />
                    <TextField
                      id={`plan-time-${dayOfWeek}`}
                      label={text.time}
                      name={`time-${dayOfWeek}`}
                      onChange={(event) => change(dayOfWeek, { plannedTime: event.target.value || null })}
                      type="time"
                      value={plannedTime ?? ''}
                    />
                  </fieldset>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </Form>
  )
}
