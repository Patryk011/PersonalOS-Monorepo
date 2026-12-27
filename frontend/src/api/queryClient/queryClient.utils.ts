import { getApiProblem } from '@api/axiosInstance/axiosInstance'

export const isSignedOut = (error: unknown) => {
  const problem = getApiProblem(error)
  return problem?.status === 401 && problem.code !== 'INVALID_CREDENTIALS'
}

export const shouldRetry = (failureCount: number, error: unknown) =>
  failureCount < 2 && (getApiProblem(error)?.status ?? 500) >= 500
