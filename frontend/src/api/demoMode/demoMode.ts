import { demoStorageKey } from './demoMode.consts'

/** The demo and everything changed in it live in this tab's session storage, so closing the tab ends it. */
export const isDemo = () => sessionStorage.getItem(demoStorageKey) !== null

export const startDemo = () => sessionStorage.setItem(demoStorageKey, '')

export const endDemo = () => sessionStorage.removeItem(demoStorageKey)

export const readDemo = () => sessionStorage.getItem(demoStorageKey)

export const saveDemo = (state: string) => sessionStorage.setItem(demoStorageKey, state)
