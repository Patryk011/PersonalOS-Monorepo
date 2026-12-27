import { Button } from '@atoms/Button/Button'

import { TextField } from '@molecules/TextField/TextField'

import { Form } from '@components/Form/Form'

import { longestName, saveTemplateText } from './SaveTemplateForm.consts'
import type { ISaveTemplateFormProps } from './SaveTemplateForm.types'

export const SaveTemplateForm = ({ onClose, onSave }: ISaveTemplateFormProps) => {
  const handleSubmit = async (data: FormData) => {
    const name = String(data.get('name')).trim()
    if (!name) {
      return { name: saveTemplateText.nameMissing }
    }
    return onSave(name)
  }

  return (
    <Form
      actionsLayout="dialog"
      onSubmit={handleSubmit}
      secondaryAction={
        <Button onClick={onClose} variant="secondary">
          {saveTemplateText.cancel}
        </Button>
      }
      submitLabel={saveTemplateText.submit}
    >
      {(errors) => (
        <TextField
          autoComplete="off"
          error={errors.name}
          id="template-name"
          label={saveTemplateText.name}
          maxLength={longestName}
          name="name"
        />
      )}
    </Form>
  )
}
