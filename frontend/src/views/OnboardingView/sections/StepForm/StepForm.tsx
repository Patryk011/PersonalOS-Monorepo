import { Button } from '@ui/Button/Button'
import { Typography } from '@ui/Typography/Typography'

import { Form } from '@components/Form/Form'

import { onboardingText } from '../../OnboardingView.consts'
import type { IStepFormProps } from './StepForm.types'

export const StepForm = ({ intro, onSkip, title, ...formProps }: IStepFormProps) => (
  <>
    <div>
      <Typography as="h1" variant="headingXl">
        {title}
      </Typography>
      <Typography as="p" tone="secondary" variant="bodyMd">
        {intro}
      </Typography>
    </div>
    <Form
      {...formProps}
      actionsLayout="start"
      secondaryAction={
        <Button onClick={onSkip} variant="ghost">
          {onboardingText.skip}
        </Button>
      }
    />
  </>
)
