export const subscribeToClock = (onChange: () => void) => {
  const timer = setInterval(onChange, 1000)
  return () => clearInterval(timer)
}

export const getTime = (timeZone?: string) =>
  new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone })

export const getTimeAtBuild = () => ''
