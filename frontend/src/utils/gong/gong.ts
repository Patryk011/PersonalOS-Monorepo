const storageKey = 'meditation-gong'

// shortcut: the choice is kept on this device only, move it to the account settings when the API has a field for it.
export const hasGong = () => localStorage.getItem(storageKey) !== 'off'

export const saveGong = (isOn: boolean) =>
  isOn ? localStorage.removeItem(storageKey) : localStorage.setItem(storageKey, 'off')
