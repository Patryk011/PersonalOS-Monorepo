const changeEvent = 'personal-os:change'

export const announceChange = () => {
  window.dispatchEvent(new Event(changeEvent))
}

export const subscribeToChanges = (onChange: () => void) => {
  window.addEventListener(changeEvent, onChange)
  return () => window.removeEventListener(changeEvent, onChange)
}
