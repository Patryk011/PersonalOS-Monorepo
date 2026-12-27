import { useState } from 'react'

import { Button } from '@atoms/Button/Button'
import { Checkbox } from '@atoms/Checkbox/Checkbox'
import { Typography } from '@atoms/Typography/Typography'

import { SelectField } from '@molecules/SelectField/SelectField'
import { TextField } from '@molecules/TextField/TextField'

import { Form } from '@components/Form/Form'

import { PlannedExercises } from '../PlannedExercises/PlannedExercises'
import { weeklyPlanDialogMessages } from '../WeeklyPlanDialog.messages'
import type { IDayDraft, TWeeklyPlanFormProps } from '../WeeklyPlanDialog.types'
import {
  hasExercises,
  toDayName,
  toTrainingDay,
  toWeekDraft,
  validateExercises,
  validateWeek,
} from '../WeeklyPlanDialog.utils'
import { exerciseNamesId, longestName } from './WeeklyPlanForm.consts'

import styles from './WeeklyPlanForm.module.scss'

export const WeeklyPlanForm = ({ exercises, messages, onClose, onSave, plan, weekStartsOn }: TWeeklyPlanFormProps) => {
  const [days, setDays] = useState(() => toWeekDraft({ plan, weekStartsOn }))
  const [openDay, setOpenDay] = useState<number>()

  const text = { ...weeklyPlanDialogMessages, ...messages }

  const change = (dayOfWeek: number, values: Partial<IDayDraft>) =>
    setDays(days.map((day) => (day.dayOfWeek === dayOfWeek ? { ...day, ...values } : day)))

  const handleSubmit = async () => {
    const errors = validateWeek(days, text)
    if (errors) {
      const wrongDay = days.find((day) => Object.keys(validateExercises(day, text)).length > 0)
      setOpenDay(wrongDay?.dayOfWeek ?? openDay)
      return errors
    }
    await onSave(days.map(toTrainingDay))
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
        <>
          <datalist id={exerciseNamesId}>
            {exercises.map(({ id, name }) => (
              <option key={id}>{name}</option>
            ))}
          </datalist>
          <ul>
            {days.map((day) => {
              const { dayOfWeek, kind, plannedTime, recoveryDay, workoutTitle } = day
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
                      {hasExercises(day) && (
                        <PlannedExercises
                          errors={errors}
                          exercises={day.exercises}
                          id={`plan-exercises-${dayOfWeek}`}
                          isOpen={openDay === dayOfWeek}
                          onChange={(changed) => change(dayOfWeek, { exercises: changed })}
                          onToggle={() => setOpenDay(openDay === dayOfWeek ? undefined : dayOfWeek)}
                          text={text}
                        />
                      )}
                    </fieldset>
                  )}
                </li>
              )
            })}
          </ul>
        </>
      )}
    </Form>
  )
}
