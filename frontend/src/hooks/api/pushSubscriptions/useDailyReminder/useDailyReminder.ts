import { useMutation, useQuery } from '@tanstack/react-query'

import { loadReminder, turnOff, turnOn } from './useDailyReminder.utils'

export const useDailyReminder = () => {
  const { data } = useQuery({ queryFn: loadReminder, queryKey: ['daily-reminder'] })
  const {
    isError: hasFailed,
    isPending: isSaving,
    mutate: setReminder,
  } = useMutation({
    mutationFn: (isOn: boolean) => (isOn && data?.publicKey ? turnOn(data.publicKey) : turnOff()),
  })

  return {
    hasFailed,
    isAvailable: Boolean(data?.publicKey),
    isOn: Boolean(data?.isOn),
    isSaving,
    isSupported: Boolean(data?.isSupported),
    setReminder,
  }
}
