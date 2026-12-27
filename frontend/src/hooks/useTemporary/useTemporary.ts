import { useEffect, useState } from 'react'

export const useTemporary = <TValue>(seconds: number) => {
  const [value, setValue] = useState<TValue>()

  useEffect(() => {
    if (value === undefined) {
      return
    }
    const timer = setTimeout(() => setValue(undefined), seconds * 1000)
    return () => clearTimeout(timer)
  }, [seconds, value])

  return [value, setValue] as const
}
