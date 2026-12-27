import { toLastText } from '@hooks/api/workouts/useWorkouts/useWorkouts.utils'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { StepField } from '@molecules/StepField/StepField'

import { Form } from '@organisms/Form/Form'

import { largest, setCardText, weightStep } from './SetCard.consts'
import type { ISetCardProps } from './SetCard.types'
import { readSet } from './SetCard.utils'

import styles from './SetCard.module.scss'

export const SetCard = ({ onRemove, onSave, set }: ISetCardProps) => {
  const { bodyweight, id, lastWeightKg, reps, setNumber, weightKg } = set

  const handleSubmit = async (data: FormData) => {
    const { errors, values } = readSet(data, bodyweight)
    if (errors) {
      return errors
    }
    await onSave(set, { ...values, completed: true })
  }

  return (
    <li className={styles.setCard}>
      <Form onSubmit={handleSubmit} submitIcon="check" submitLabel={`Save set ${setNumber}`}>
        {(errors) => (
          <>
            <div className={styles.header}>
              <Typography variant="labelMd">{`Set ${setNumber}`}</Typography>
              <Typography className={styles.last} hasTabularNumbers tone="secondary" variant="bodyMd">
                {toLastText(set)}
              </Typography>
              <Button icon="trash-2" isIconOnly onClick={onRemove} variant="ghost">
                {`Remove set ${setNumber}`}
              </Button>
            </div>
            <div className={styles.steps} key={id}>
              {!bodyweight && (
                <StepField
                  error={errors.weightKg}
                  firstValue={weightKg ?? lastWeightKg ?? 0}
                  id="set-weight"
                  label={setCardText.weight}
                  max={largest}
                  name="weightKg"
                  step={weightStep}
                  unit="kg"
                />
              )}
              <StepField
                error={errors.reps}
                firstValue={reps}
                id="set-reps"
                label={setCardText.reps}
                max={largest}
                name="reps"
                step={1}
              />
            </div>
          </>
        )}
      </Form>
    </li>
  )
}
