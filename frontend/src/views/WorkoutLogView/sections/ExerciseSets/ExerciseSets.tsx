import { toLastText, toSetText } from '@hooks/api/workouts/useWorkouts/useWorkouts.utils'

import { Button } from '@atoms/Button/Button'
import { Checkbox } from '@atoms/Checkbox/Checkbox'
import { Typography } from '@atoms/Typography/Typography'

import { toPlanText } from '../ExerciseSummary/ExerciseSummary.utils'
import { SetCard } from '../SetCard/SetCard'
import { exerciseSetsText, mostSets } from './ExerciseSets.consts'
import type { IExerciseSetsProps } from './ExerciseSets.types'

import styles from './ExerciseSets.module.scss'

export const ExerciseSets = ({ name, onAddSet, onRemoveSet, onSaveSet, onToggleSet, sets }: IExerciseSetsProps) => {
  const activeId = sets.find(({ completed }) => !completed)?.id
  const doneCount = sets.filter(({ completed }) => completed).length
  const last = sets.at(-1)

  return (
    <section aria-labelledby="exercise-name" className={styles.exerciseSets}>
      <div className={styles.header}>
        <div>
          <Typography as="h2" id="exercise-name" variant="headingMd">
            {name}
          </Typography>
          <Typography as="p" hasTabularNumbers tone="secondary" variant="bodySm">
            {toPlanText(sets)}
          </Typography>
        </div>
        <Typography hasTabularNumbers tone="secondary" variant="bodyMd">
          {`${doneCount} of ${sets.length} sets`}
        </Typography>
      </div>
      <ol>
        {sets.map((set) =>
          set.id === activeId ? (
            <SetCard key="active" onRemove={() => onRemoveSet(set)} onSave={onSaveSet} set={set} />
          ) : (
            <li className={styles.set} key={set.id}>
              <Typography variant="labelMd">{`Set ${set.setNumber}`}</Typography>
              <Typography hasTabularNumbers tone="secondary" variant="bodyMd">
                {toLastText(set)}
              </Typography>
              <Typography
                hasTabularNumbers
                tone={set.completed ? undefined : 'secondary'}
                variant={set.completed ? 'labelMd' : 'bodyMd'}
              >
                {set.completed ? toSetText(set) : exerciseSetsText.planned}
              </Typography>
              <Checkbox
                aria-label={`Set ${set.setNumber} done`}
                checked={set.completed}
                id={`set-${set.id}`}
                onChange={() => onToggleSet(set)}
              />
            </li>
          ),
        )}
      </ol>
      {last && last.setNumber < mostSets && (
        <Button className={styles.add} icon="plus" onClick={() => onAddSet(last)} variant="ghost">
          {exerciseSetsText.addSet}
        </Button>
      )}
    </section>
  )
}
