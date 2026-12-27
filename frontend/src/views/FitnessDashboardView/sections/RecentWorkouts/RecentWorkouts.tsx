import { formatShortDay } from '@utils/formatShortDay/formatShortDay'

import { toWorkoutLength, toWorkoutTotal } from '@hooks/api/workouts/useWorkouts/useWorkouts.utils'

import { Button } from '@atoms/Button/Button'

import { Section } from '@molecules/Section/Section'

import { TrainingRow } from '../TrainingRow/TrainingRow'
import { recentWorkoutsText, shownWorkouts } from './RecentWorkouts.consts'
import type { IRecentWorkoutsProps } from './RecentWorkouts.types'

export const RecentWorkouts = ({ workouts }: IRecentWorkoutsProps) => (
  <Section
    aside={
      <Button href="/fitness/workouts" isSmall variant="secondary">
        {recentWorkoutsText.all}
      </Button>
    }
    id="recent-workouts"
    title={recentWorkoutsText.title}
  >
    <ul>
      {workouts.slice(0, shownWorkouts).map((workout) => (
        <TrainingRow
          day={formatShortDay(new Date(`${workout.date}T00:00`))}
          detail={[toWorkoutLength(workout), toWorkoutTotal(workout)].filter(Boolean).join(', ')}
          key={workout.id}
          kind="actual"
          title={workout.title}
        />
      ))}
    </ul>
  </Section>
)
