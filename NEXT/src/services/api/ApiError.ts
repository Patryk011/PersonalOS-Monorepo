import type { TSchemas } from './api.types'

type TProblem = Partial<TSchemas['ApiProblemDetail']>

export class ApiError extends Error {
  readonly code: string
  readonly fieldErrors: ReadonlyArray<TSchemas['ValidationFieldError'] & {}>
  readonly status: number

  constructor(status: number, problem: TProblem = {}) {
    super(problem.detail ?? `Request failed with status ${status}`)
    this.name = 'ApiError'
    this.code = problem.code ?? 'UNKNOWN'
    this.fieldErrors = problem.errors?.filter((error) => error !== null) ?? []
    this.status = status
  }
}
