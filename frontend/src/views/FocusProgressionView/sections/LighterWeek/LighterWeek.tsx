import { useState } from 'react'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { Dialog } from '@molecules/Dialog/Dialog'
import { Section } from '@molecules/Section/Section'
import { SelectField } from '@molecules/SelectField/SelectField'

import { Form } from '@organisms/Form/Form'

import { lighterWeekText } from './LighterWeek.consts'
import type { ILighterWeekProps } from './LighterWeek.types'
import { toDeloadText, toWeekOptions } from './LighterWeek.utils'

import styles from './LighterWeek.module.scss'

export const LighterWeek = ({ days, deloadWeek, onPlan, thisWeek }: ILighterWeekProps) => {
  const [isOpen, setIsOpen] = useState(false)

  const action = deloadWeek.scheduled ? lighterWeekText.move : lighterWeekText.plan

  const close = () => setIsOpen(false)

  const handleSubmit = async (data: FormData) => {
    await onPlan({ weekStart: String(data.get('weekStart')) })
    close()
  }

  return (
    <Section id="lighter-week" title={lighterWeekText.title}>
      <Typography as="p" tone="secondary" variant="bodyMd">
        {toDeloadText({ days, deloadWeek })}
      </Typography>
      <Button className={styles.move} onClick={() => setIsOpen(true)} variant="secondary">
        {action}
      </Button>
      <Dialog id="deload-week" isOpen={isOpen} onClose={close} title={action}>
        <Form
          actionsLayout="dialog"
          onSubmit={handleSubmit}
          secondaryAction={
            <Button onClick={close} variant="secondary">
              {lighterWeekText.cancel}
            </Button>
          }
          submitLabel={lighterWeekText.save}
        >
          {() => (
            <>
              <Typography as="p" tone="secondary" variant="bodyMd">
                {lighterWeekText.description}
              </Typography>
              <SelectField
                defaultValue={deloadWeek.weekStart}
                id="deload-week-start"
                label={lighterWeekText.week}
                name="weekStart"
                options={toWeekOptions(thisWeek)}
              />
            </>
          )}
        </Form>
      </Dialog>
    </Section>
  )
}
