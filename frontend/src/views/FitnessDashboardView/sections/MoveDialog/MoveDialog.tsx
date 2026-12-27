import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { Dialog } from '@molecules/Dialog/Dialog'
import { TextField } from '@molecules/TextField/TextField'

import { Form } from '@components/Form/Form'

import { moveDialogText } from './MoveDialog.consts'
import type { IMoveDialogProps } from './MoveDialog.types'

import styles from './MoveDialog.module.scss'

export const MoveDialog = ({ isOpen, onClose, onMove, today, workout }: IMoveDialogProps) => {
  const { day, plannedTime, title } = workout
  const fromDate = toIsoDay(day)

  const handleSubmit = async (data: FormData) => {
    const toDate = String(data.get('toDate'))
    if (!toDate) {
      return { toDate: moveDialogText.dayError }
    }
    if (toDate < today) {
      return { toDate: moveDialogText.pastError }
    }
    await onMove({ fromDate, plannedTime: String(data.get('plannedTime')) || undefined, toDate })
    onClose()
  }

  return (
    <Dialog id="move-workout" isOpen={isOpen} onClose={onClose} title={`Move ${title}`}>
      <Form
        actionsLayout="dialog"
        onSubmit={handleSubmit}
        secondaryAction={
          <Button onClick={onClose} variant="secondary">
            {moveDialogText.cancel}
          </Button>
        }
        submitLabel={moveDialogText.save}
      >
        {(errors) => (
          <>
            <Typography as="p" tone="secondary" variant="bodyMd">
              {moveDialogText.note}
            </Typography>
            <div className={styles.pair}>
              <TextField
                defaultValue={fromDate}
                error={errors.toDate}
                id="move-day"
                label={moveDialogText.day}
                min={today}
                name="toDate"
                type="date"
              />
              <TextField
                defaultValue={plannedTime ?? ''}
                error={errors.plannedTime}
                id="move-time"
                label={moveDialogText.time}
                name="plannedTime"
                type="time"
              />
            </div>
          </>
        )}
      </Form>
    </Dialog>
  )
}
