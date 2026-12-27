import type { IDayValues } from '@hooks/useOnboarding/useOnboarding.types'

import { TextField } from '@molecules/TextField/TextField'

import type { IStepProps } from '../../OnboardingView.types'
import { StepForm } from '../StepForm/StepForm'
import { dayStepText, usualLunch } from './DayStep.consts'
import { readDay, validateDay } from './DayStep.utils'

import styles from './DayStep.module.scss'

export const DayStep = ({ onSave, onSkip, settings, submitLabel }: IStepProps<IDayValues>) => {
  const handleSubmit = async (data: FormData) => {
    const day = readDay(data)
    const errors = validateDay(day)
    if (errors) {
      return errors
    }
    await onSave(day)
  }

  return (
    <StepForm
      intro={dayStepText.intro}
      onSkip={onSkip}
      onSubmit={handleSubmit}
      submitLabel={submitLabel}
      title={dayStepText.title}
    >
      {(errors) => (
        <>
          <div className={styles.pair}>
            <TextField
              defaultValue={settings.dayStartTime}
              error={errors.dayStartTime}
              id="day-start"
              label={dayStepText.dayStart}
              name="dayStartTime"
              type="time"
            />
            <TextField
              defaultValue={settings.dayEndTime}
              error={errors.dayEndTime}
              id="day-end"
              label={dayStepText.dayEnd}
              name="dayEndTime"
              type="time"
            />
          </div>
          <div className={styles.pair}>
            <TextField
              defaultValue={usualLunch.start}
              error={errors.lunchStartTime}
              hint={dayStepText.lunchHint}
              id="lunch-start"
              label={dayStepText.lunchStart}
              name="lunchStartTime"
              type="time"
            />
            <TextField
              defaultValue={usualLunch.end}
              error={errors.lunchEndTime}
              id="lunch-end"
              label={dayStepText.lunchEnd}
              name="lunchEndTime"
              type="time"
            />
          </div>
        </>
      )}
    </StepForm>
  )
}
