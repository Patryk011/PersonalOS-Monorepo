import type { TApiProblem, TSchemas } from './api.types'

export class CApiError extends Error {
  readonly code: string
  readonly fieldErrors: ReadonlyArray<TSchemas['ValidationFieldError'] & {}>
  readonly status: number

  constructor(status: number, problem: TApiProblem = {}) {
    super(problem.detail ?? `Request failed with status ${status}`)
    this.name = 'CApiError'
    this.code = problem.code ?? 'UNKNOWN'
    this.fieldErrors = problem.errors?.filter((error) => error !== null) ?? []
    this.status = status
  }
}
