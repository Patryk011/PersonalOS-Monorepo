import { create, isAxiosError } from 'axios'

import type { TApiProblem } from '@api/api.types'
import { isDemo } from '@api/demoMode/demoMode'

const csrfCookieName = 'XSRF-TOKEN'

const isWrite = (method?: string) => method !== 'get'

export const axiosInstance = create({
  baseURL: `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080'}/api/v1`,
  withCredentials: true,
  withXSRFToken: ({ method }) => isWrite(method),
  xsrfCookieName: csrfCookieName,
  xsrfHeaderName: 'X-XSRF-TOKEN',
})

axiosInstance.interceptors.request.use(async (config) => {
  if (isDemo() && !config.url?.startsWith('/auth/')) {
    const { demoAdapter } = await import('@api/demoServer/demoServer')
    return Object.assign(config, { adapter: demoAdapter })
  }
  if (isWrite(config.method) && !document.cookie.includes(`${csrfCookieName}=`)) {
    await axiosInstance.get('/auth/csrf')
  }
  return config
})

export const getApiProblem = (error: unknown): null | TApiProblem => {
  if (!isAxiosError<TApiProblem>(error) || !error.response) {
    return null
  }
  return { ...error.response.data, status: error.response.status }
}
