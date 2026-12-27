import { useState } from 'react'

import { Button } from '@atoms/Button/Button'
import { Checkbox } from '@atoms/Checkbox/Checkbox'
import { Typography } from '@atoms/Typography/Typography'

import { Choices } from '@molecules/Choices/Choices'

import { Form } from '@organisms/Form/Form'

import { applyTemplateText } from './ApplyTemplateForm.consts'
import type { IApplyTemplateFormProps } from './ApplyTemplateForm.types'

import styles from './ApplyTemplateForm.module.scss'

export const ApplyTemplateForm = ({ isDayPlanned, onApply, onClose, templates }: IApplyTemplateFormProps) => {
  const [templateId, setTemplateId] = useState(templates[0]?.id ?? '')
  const [isReplacing, setIsReplacing] = useState(false)

  const handleSubmit = async () => {
    await onApply({ id: templateId, replaceExisting: isReplacing })
    onClose()
  }

  return (
    <Form
      actionsLayout="dialog"
      onSubmit={handleSubmit}
      secondaryAction={
        <Button onClick={onClose} variant="secondary">
          {applyTemplateText.cancel}
        </Button>
      }
      submitLabel={applyTemplateText.submit}
    >
      {() => (
        <>
          <Choices
            legend={applyTemplateText.legend}
            name="template"
            onChange={setTemplateId}
            options={templates.map(({ id, name }) => ({ label: name, value: id }))}
            value={templateId}
          />
          {isDayPlanned && (
            <div className={styles.replace}>
              <Checkbox
                checked={isReplacing}
                id="replace-day"
                onChange={(event) => setIsReplacing(event.target.checked)}
              />
              <Typography as="label" htmlFor="replace-day" variant="bodyMd">
                {applyTemplateText.replace}
              </Typography>
            </div>
          )}
        </>
      )}
    </Form>
  )
}
