import { CApiError } from './CApiError'

export const isSignedOut = (error: unknown) => error instanceof CApiError && error.status === 401
