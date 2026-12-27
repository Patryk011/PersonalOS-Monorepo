import type { components, paths } from './schema'

export type TSchemas = components['schemas']

export type TApiProblem = Partial<TSchemas['ApiProblemDetail']>

export type TApiMethod = 'delete' | 'get' | 'patch' | 'post' | 'put'

export type TApiPath<TMethod extends TApiMethod> = {
  [TPath in keyof paths]: paths[TPath][TMethod] extends { responses: unknown } ? TPath : never
}[keyof paths]

type TOperation<TMethod extends TApiMethod, TPath extends TApiPath<TMethod>> = paths[TPath][TMethod]

type TJsonContent<TValue> = TValue extends { content: { 'application/json': infer TJson } } ? TJson : never

type TQuery<TValue> = TValue extends { parameters: { query?: infer TParameters } } ? TParameters | undefined : undefined

export type TApiInput<TMethod extends TApiMethod, TPath extends TApiPath<TMethod>> = TMethod extends 'get'
  ? TQuery<TOperation<TMethod, TPath>>
  : TOperation<TMethod, TPath> extends { requestBody: infer TRequestBody }
    ? TJsonContent<TRequestBody>
    : TOperation<TMethod, TPath> extends { requestBody?: infer TOptionalBody }
      ? TJsonContent<NonNullable<TOptionalBody>> | undefined
      : undefined

export type TApiArguments<
  TMethod extends TApiMethod,
  TPath extends TApiPath<TMethod>,
> = TPath extends `${string}{${string}}${string}{${string}}`
  ? [input: TApiInput<TMethod, TPath>, ids: readonly [string, string]]
  : TPath extends `${string}{${string}}${string}`
    ? [input: TApiInput<TMethod, TPath>, id: string]
    : undefined extends TApiInput<TMethod, TPath>
      ? [input?: TApiInput<TMethod, TPath>, id?: undefined]
      : [input: TApiInput<TMethod, TPath>, id?: undefined]

export type TApiResult<TMethod extends TApiMethod, TPath extends TApiPath<TMethod>> =
  TOperation<TMethod, TPath> extends { responses: infer TResponses }
    ? TResponses extends { 200: infer TResponse } | { 201: infer TResponse }
      ? TJsonContent<TResponse>
      : undefined
    : never
