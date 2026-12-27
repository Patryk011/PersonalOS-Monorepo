import { MutationObserver, QueryObserver } from '@tanstack/react-query'
import { AxiosError, type AxiosResponse } from 'axios'
import { afterEach, expect, test, vi } from 'vitest'

import { createQueryClient } from '@api/queryClient/queryClient'

const toError = (status: number, code?: string) =>
  new AxiosError('Request failed', undefined, undefined, undefined, { data: { code }, status } as AxiosResponse)

const showList = async (queryFn: () => Promise<unknown>, meta?: Record<string, unknown>) => {
  const onSignedOut = vi.fn()
  const client = createQueryClient(onSignedOut)
  const observer = new QueryObserver(client, { meta, queryFn, queryKey: ['list'] })
  observer.subscribe(() => undefined)
  await vi.waitFor(() => expect(observer.getCurrentResult().isPending).toBe(false))
  return {
    change: (mutationFn: () => Promise<unknown>) => new MutationObserver(client, { mutationFn }).mutate(),
    client,
    observer,
    onSignedOut,
  }
}

const cleanUp: Array<() => void> = []

afterEach(() => cleanUp.splice(0).forEach((clean) => clean()))

test('a saved change waits until the shown data is refreshed', async () => {
  const queryFn = vi.fn().mockResolvedValueOnce(['old']).mockResolvedValue(['new'])
  const { change, client, observer } = await showList(queryFn)
  cleanUp.push(() => client.clear())

  await change(async () => undefined)

  expect(observer.getCurrentResult().data).toEqual(['new'])
})

test('changes that overlap are refreshed once, after the last one', async () => {
  const queryFn = vi.fn().mockResolvedValue(['item'])
  const { change, client } = await showList(queryFn)
  cleanUp.push(() => client.clear())
  const last = Promise.withResolvers<void>()

  const slow = change(() => last.promise)
  await change(async () => undefined)
  expect(queryFn).toHaveBeenCalledTimes(1)
  last.resolve()
  await slow

  expect(queryFn).toHaveBeenCalledTimes(2)
})

test('a change made during a refresh is not overwritten by the older answer', async () => {
  const older = Promise.withResolvers<Array<string>>()
  const queryFn = vi
    .fn()
    .mockResolvedValueOnce(['old'])
    .mockReturnValueOnce(older.promise)
    .mockResolvedValue(['newest'])
  const { change, client, observer } = await showList(queryFn)
  cleanUp.push(() => client.clear())

  const first = change(async () => undefined)
  await vi.waitFor(() => expect(queryFn).toHaveBeenCalledTimes(2))
  await change(async () => undefined)
  older.resolve(['older'])
  await first

  expect(observer.getCurrentResult().data).toEqual(['newest'])
})

test('data marked as kept is not loaded again after a change', async () => {
  const queryFn = vi.fn().mockResolvedValue(['item'])
  const { change, client } = await showList(queryFn, { isKept: true })
  cleanUp.push(() => client.clear())

  await change(async () => undefined)

  expect(queryFn).toHaveBeenCalledOnce()
})

test('an ended session leads to sign-in, a wrong password does not', async () => {
  const { change, client, onSignedOut } = await showList(async () => [])
  cleanUp.push(() => client.clear())

  await expect(change(() => Promise.reject(toError(401, 'INVALID_CREDENTIALS')))).rejects.toThrow()
  expect(onSignedOut).not.toHaveBeenCalled()
  await expect(change(() => Promise.reject(toError(401, 'UNAUTHORIZED')))).rejects.toThrow()
  expect(onSignedOut).toHaveBeenCalledOnce()
})

test('data of a page that was just left is shown again without a new request, until a change or sign-out', async () => {
  const { change, client } = await showList(async () => [])
  cleanUp.push(() => client.clear())
  const leftPage = { queryFn: vi.fn().mockResolvedValue(['item']), queryKey: ['left-page'] }

  await client.fetchQuery(leftPage)
  await client.fetchQuery(leftPage)
  expect(leftPage.queryFn).toHaveBeenCalledOnce()

  await change(async () => undefined)
  expect(client.getQueryData(leftPage.queryKey)).toBeUndefined()

  await client.fetchQuery(leftPage)
  await expect(client.fetchQuery({ queryFn: () => Promise.reject(toError(401)), queryKey: ['next'] })).rejects.toThrow()
  expect(client.getQueryData(leftPage.queryKey)).toBeUndefined()
})
