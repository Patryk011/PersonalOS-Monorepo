import { useState } from 'react'

import { breakMinutes, focusMinutes } from '@utils/focusMinutes/focusMinutes'
import { formatDuration } from '@utils/formatDuration/formatDuration'
import { toDurationOptions } from '@utils/toDurationOptions/toDurationOptions'

import type { IFocusValues } from '@hooks/useOnboarding/useOnboarding.types'

import { SelectField } from '@components/SelectField/SelectField'

import type { IStepProps } from '../../OnboardingView.types'
import { StepForm } from '../StepForm/StepForm'
import { firstSessions, focusStepText } from './FocusStep.consts'
import { toSessionOptions } from './FocusStep.utils'

import styles from './FocusStep.module.scss'

export const FocusStep = ({ onSave, onSkip, settings, submitLabel }: IStepProps<IFocusValues>) => {
  const [focusBreakSeconds, setFocusBreakSeconds] = useState(settings.focusBreakSeconds)
  const [focusWorkSeconds, setFocusWorkSeconds] = useState(settings.focusWorkSeconds)
  const [chosenSessions, setChosenSessions] = useState(firstSessions)

  const sessionOptions = toSessionOptions(focusWorkSeconds)
  const sessions = Math.min(chosenSessions, sessionOptions.length)

  const handleSubmit = async () => {
    await onSave({ focusBreakSeconds, focusWorkSeconds, sessions })
  }

  return (
    <StepForm
      intro={focusStepText.intro}
      onSkip={onSkip}
      onSubmit={handleSubmit}
      submitLabel={submitLabel}
      title={focusStepText.title}
    >
      {() => (
        <>
          <div className={styles.pair}>
            <SelectField
              id="session-length"
              label={focusStepText.session}
              onChange={(event) => setFocusWorkSeconds(Number(event.target.value))}
              options={toDurationOptions(focusMinutes, settings.focusWorkSeconds)}
              value={focusWorkSeconds}
            />
            <SelectField
              id="break-length"
              label={focusStepText.break}
              onChange={(event) => setFocusBreakSeconds(Number(event.target.value))}
              options={toDurationOptions(breakMinutes, settings.focusBreakSeconds)}
              value={focusBreakSeconds}
            />
          </div>
          <SelectField
            hint={`${formatDuration(sessions * focusWorkSeconds)} of focus a day`}
            id="sessions"
            label={focusStepText.sessions}
            onChange={(event) => setChosenSessions(Number(event.target.value))}
            options={sessionOptions}
            value={sessions}
          />
        </>
      )}
    </StepForm>
  )
}
