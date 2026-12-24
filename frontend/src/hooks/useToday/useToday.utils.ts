export const subscribeToVisibility = (onChange: () => void) => {
  document.addEventListener('visibilitychange', onChange)
  return () => document.removeEventListener('visibilitychange', onChange)
}

export const getToday = (timeZone?: string) => new Date().toLocaleDateString('en-US', { timeZone })

export const getTodayAtBuild = () => null
