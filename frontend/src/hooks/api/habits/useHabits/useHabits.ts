import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  clearHabitDay,
  createHabit,
  deleteHabit as removeHabit,
  getHabits,
  setHabitDay,
  updateHabit,
} from '@api/habits/habits.api'

import { useOptimisticSave } from '@hooks/useOptimisticSave/useOptimisticSave'

import type { THabit, THabitDay, THabitMark } from './useHabits.types'
import { changeDay } from './useHabits.utils'

/** The last day of the range is today. */
export const useHabits = (from: string, today: string) => {
  const queryClient = useQueryClient()
  const queryKey = ['habits', from, today]
  const {
    data: habits,
    isLoadingError: hasFailed,
    refetch: retry,
  } = useQuery({ queryFn: () => getHabits({ from, to: today }), queryKey })
  const { save, unsaved } = useOptimisticSave('habit-days')
  const { mutateAsync: addHabit } = useMutation({ mutationFn: createHabit })
  const { mutateAsync: changeHabit } = useMutation({ mutationFn: updateHabit })
  const { mutateAsync: deleteHabit } = useMutation({ mutationFn: removeHabit })

  const show = (id: string, day: THabitDay) =>
    queryClient.setQueryData<Array<THabit>>(queryKey, (current) => current && changeDay(current, id, day))

  const markDay = ({ id }: THabit, day: THabitDay, mark: null | THabitMark) => {
    const { date } = day
    return save({
      request: () => (mark ? setHabitDay({ date, id, status: mark }) : clearHabitDay({ date, id })),
      show: () => show(id, { date, status: mark ?? (date === today ? 'PENDING' : 'MISSED') }),
      undo: () => show(id, day),
    })
  }

  return { addHabit, changeHabit, deleteHabit, habits, hasFailed, markDay, retry, unsaved }
}
