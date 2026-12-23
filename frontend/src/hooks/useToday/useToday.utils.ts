export const subscribeToVisibility = (onChange: () => void) => {
  document.addEventListener('visibilitychange', onChange)
  return () => document.removeEventListener('visibilitychange', onChange)
}

export const getToday = () => new Date().toDateString()

export const getTodayAtBuild = () => null
