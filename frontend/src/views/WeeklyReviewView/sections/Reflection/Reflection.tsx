import { Button } from '@atoms/Button/Button'

import { TextArea } from '@molecules/TextArea/TextArea'

import { Form } from '@components/Form/Form'

import { longestReflection, reflectionFields, reflectionText } from './Reflection.consts'
import type { IReflectionProps } from './Reflection.types'

export const Reflection = ({ onBack, onSave, review }: IReflectionProps) => {
  const handleSubmit = async (form: FormData) => {
    const [wins, difficulties, lessons] = reflectionFields.map(({ name }) => String(form.get(name)))
    await onSave({ difficulties: difficulties ?? '', lessons: lessons ?? '', wins: wins ?? '' })
  }

  return (
    <Form
      actionsLayout="steps"
      onSubmit={handleSubmit}
      secondaryAction={
        <Button onClick={onBack} variant="secondary">
          {reflectionText.back}
        </Button>
      }
      submitLabel={reflectionText.next}
    >
      {(errors) =>
        reflectionFields.map(({ label, name }) => (
          <TextArea
            defaultValue={review[name] ?? ''}
            error={errors[name]}
            id={name}
            key={name}
            label={label}
            maxLength={longestReflection}
            name={name}
            size="lg"
          />
        ))
      }
    </Form>
  )
}
