import { getApiProblem } from '@api/axiosInstance/axiosInstance'

export const ignoreConflict = (error: unknown) => {
  if (getApiProblem(error)?.status === 409) {
    return
  }
  throw error
}
