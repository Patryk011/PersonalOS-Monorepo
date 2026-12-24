import type { components, paths } from './schema'

export type TSchemas = components['schemas']

export type TApiProblem = Partial<TSchemas['ApiProblemDetail']>

export type TApiMethod = 'delete' | 'get' | 'patch' | 'post' | 'put'

export type TApiPath<TMethod extends TApiMethod> = {
  [TPath in keyof paths]: paths[TPath][TMethod] extends { responses: unknown } ? TPath : never
}[keyof paths]

type TOperation<TMethod extends TApiMethod, TPath extends TApiPath<TMethod>> = paths[TPath][TMethod]

type TJsonContent<TValue> = TValue extends { content: { 'application/json': infer TJson } } ? TJson : never

export type TApiBody<TMethod extends TApiMethod, TPath extends TApiPath<TMethod>> =
  TOperation<TMethod, TPath> extends { requestBody: infer TRequestBody } ? TJsonContent<TRequestBody> : undefined

export type TApiArguments<TMethod extends TApiMethod, TPath extends TApiPath<TMethod>> = TPath extends `${string}{id}`
  ? [body: TApiBody<TMethod, TPath>, id: string]
  : TApiBody<TMethod, TPath> extends undefined
    ? [body?: undefined, id?: undefined]
    : [body: TApiBody<TMethod, TPath>, id?: undefined]

export type TApiResult<TMethod extends TApiMethod, TPath extends TApiPath<TMethod>> =
  TOperation<TMethod, TPath> extends { responses: infer TResponses }
    ? TResponses extends { 200: infer TResponse } | { 201: infer TResponse }
      ? TJsonContent<TResponse>
      : undefined
    : never
