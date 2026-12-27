import { CApiError } from './CApiError'

export const ignoreConflict = (error: unknown) => {
  if (error instanceof CApiError && error.status === 409) {
    return
  }
  throw error
}
