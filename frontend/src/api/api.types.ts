import type { components } from './schema'

export type TSchemas = components['schemas']

export type TApiProblem = Partial<TSchemas['ApiProblemDetail']>
