import { useState } from 'react'

import { useDayTemplates } from '@hooks/api/dayTemplates/useDayTemplates/useDayTemplates'
import type { TNewDayTemplate } from '@hooks/api/dayTemplates/useDayTemplates/useDayTemplates.types'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import type { ITemplateFormProps } from '../TemplateDialog.types'
import { ApplyTemplateForm } from './ApplyTemplateForm/ApplyTemplateForm'
import { SaveTemplateForm } from './SaveTemplateForm/SaveTemplateForm'
import { templatesText } from './Templates.consts'
import { toTemplateItems } from './Templates.utils'

export const Templates = ({ items, onApply, onClose }: ITemplateFormProps) => {
  const { addTemplate, hasFailed, retry, templates } = useDayTemplates()
  const [isSaving, setIsSaving] = useState(false)

  const templateItems = toTemplateItems(items)
  const hasTemplates = templates !== undefined && templates.length > 0

  const handleSave = async (name: TNewDayTemplate['name']) => {
    await addTemplate({ defaultTemplate: !hasTemplates, items: templateItems, name })
    setIsSaving(false)
  }

  if (hasFailed) {
    return (
      <div role="alert">
        <Typography as="p" variant="bodyMd">
          {templatesText.failed}
        </Typography>
        <Button onClick={() => retry()} variant="secondary">
          {templatesText.retry}
        </Button>
      </div>
    )
  }
  if (!templates) {
    return (
      <Typography as="p" tone="secondary" variant="bodyMd">
        {templatesText.loading}
      </Typography>
    )
  }
  if (hasTemplates && !isSaving) {
    return (
      <>
        <ApplyTemplateForm isDayPlanned={items.length > 0} onApply={onApply} onClose={onClose} templates={templates} />
        {templateItems.length > 0 && (
          <Button icon="plus" onClick={() => setIsSaving(true)} variant="ghost">
            {templatesText.saveDay}
          </Button>
        )}
      </>
    )
  }

  return (
    <>
      {!hasTemplates && (
        <Typography as="p" tone="secondary" variant="bodyMd">
          {templateItems.length > 0 ? templatesText.firstTemplate : templatesText.empty}
        </Typography>
      )}
      {templateItems.length > 0 && <SaveTemplateForm onClose={onClose} onSave={handleSave} />}
    </>
  )
}
