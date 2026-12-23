import { useSyncExternalStore } from 'react'

const subscribe = (onChange: () => void) => {
  document.addEventListener('visibilitychange', onChange)
  return () => document.removeEventListener('visibilitychange', onChange)
}

const getToday = () => new Date().toDateString()

const getTodayAtBuild = () => null

// Null in the exported HTML, because the build day is not the visitor's day.
export const useToday = () => {
  const today = useSyncExternalStore(subscribe, getToday, getTodayAtBuild)
  return today === null ? null : new Date(today)
}
