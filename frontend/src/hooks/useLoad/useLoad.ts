import { useEffect, useState } from 'react'

import { useRouter } from 'next/navigation'

import { isSignedOut } from '@services/api/isSignedOut'

import type { ILoadResult } from './useLoad.types'

export const useLoad = <TData>(load: () => Promise<TData>) => {
  const router = useRouter()

  const [result, setResult] = useState<ILoadResult<TData>>({})

  const isPending = !result.data && !result.hasFailed

  const retry = () => setResult({})

  const update = (change: (data: TData) => TData) =>
    setResult((current) => (current.data ? { data: change(current.data) } : current))

  useEffect(() => {
    if (!isPending) {
      return
    }
    const controller = new AbortController()

    const handleError = (error: unknown) => {
      if (controller.signal.aborted) {
        return
      }
      if (isSignedOut(error)) {
        router.replace('/sign-in')
        return
      }
      setResult({ hasFailed: true })
    }

    load().then((data) => {
      if (!controller.signal.aborted) {
        setResult({ data })
      }
    }, handleError)

    return () => controller.abort()
  }, [isPending, load, router])

  return { ...result, retry, update }
}
