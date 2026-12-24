import { useEffect, useState } from 'react'

import { useRouter } from 'next/navigation'

import { CApiError } from '@services/api/CApiError'

import type { ILoadResult } from './useLoad.types'

export const useLoad = <TData>(load: () => Promise<TData>) => {
  const router = useRouter()

  const [result, setResult] = useState<ILoadResult<TData>>({})

  const isPending = !result.data && !result.hasFailed

  const retry = () => setResult({})

  useEffect(() => {
    if (!isPending) {
      return
    }
    const controller = new AbortController()

    const handleError = (error: unknown) => {
      if (controller.signal.aborted) {
        return
      }
      if (error instanceof CApiError && error.status === 401) {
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

  return { ...result, retry }
}
