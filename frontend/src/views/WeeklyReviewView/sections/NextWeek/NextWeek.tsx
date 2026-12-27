import { Button } from '@atoms/Button/Button'

import { TextField } from '@molecules/TextField/TextField'

import { Form } from '@organisms/Form/Form'

import { longestPriority, nextWeekText, priorityNames } from './NextWeek.consts'
import type { INextWeekProps } from './NextWeek.types'

export const NextWeek = ({ onBack, onSave, review }: INextWeekProps) => {
  const handleSubmit = async (form: FormData) => {
    await onSave(priorityNames.map((name) => String(form.get(name)).trim()).filter(Boolean))
  }

  return (
    <Form
      actionsLayout="steps"
      onSubmit={handleSubmit}
      secondaryAction={
        <Button onClick={onBack} variant="secondary">
          {nextWeekText.back}
        </Button>
      }
      submitLabel={nextWeekText.finish}
    >
      {() =>
        priorityNames.map((name, index) => (
          <TextField
            autoComplete="off"
            defaultValue={review.nextWeekPlannerTasks[index]?.title}
            id={name}
            key={name}
            label={`Priority ${index + 1}`}
            maxLength={longestPriority}
            name={name}
          />
        ))
      }
    </Form>
  )
}
