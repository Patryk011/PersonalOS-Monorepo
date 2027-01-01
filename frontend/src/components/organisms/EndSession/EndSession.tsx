import { useState } from 'react'

import { formatDuration } from '@utils/formatDuration/formatDuration'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { Dialog } from '@molecules/Dialog/Dialog'

import { Form } from '@organisms/Form/Form'

import { endSessionText } from './EndSession.consts'
import type { IEndSessionProps } from './EndSession.types'

export const EndSession = ({ className, elapsedSeconds, onDiscard, onSave, plannedSeconds }: IEndSessionProps) => {
  const [isOpen, setIsOpen] = useState(false)

  const closeThen = (end: () => void) => () => {
    setIsOpen(false)
    end()
  }

  return (
    <>
      <Button className={className} icon="square" onClick={() => setIsOpen(true)} variant="secondary">
        {endSessionText.end}
      </Button>
      <Dialog id="end-session" isOpen={isOpen} onClose={() => setIsOpen(false)} title={endSessionText.title}>
        <Form
          actionsLayout="dialog"
          onSubmit={async () => closeThen(onSave)()}
          secondaryAction={
            <Button onClick={closeThen(onDiscard)} variant="secondary">
              {endSessionText.discard}
            </Button>
          }
          submitLabel={endSessionText.save}
        >
          {() => (
            <Typography as="p" hasTabularNumbers tone="secondary" variant="bodyMd">
              {`You focused for ${formatDuration(elapsedSeconds)} of the planned ${formatDuration(plannedSeconds)}. ${endSessionText.hint}`}
            </Typography>
          )}
        </Form>
      </Dialog>
    </>
  )
}
