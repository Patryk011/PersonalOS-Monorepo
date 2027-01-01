import type { AxiosAdapter } from 'axios'

import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { readDemo, saveDemo } from '@api/demoMode/demoMode'

import { accountRoutes } from './accountRoutes/accountRoutes'
import { dashboardRoutes } from './dashboardRoutes/dashboardRoutes'
import type { IDemoState, TDemoRoutes } from './demoServer.types'
import { findRoute } from './demoServer.utils'
import { financeRoutes } from './financeRoutes/financeRoutes'
import { fitnessRoutes } from './fitnessRoutes/fitnessRoutes'
import { focusRoutes } from './focusRoutes/focusRoutes'
import { habitRoutes } from './habitRoutes/habitRoutes'
import { meditationRoutes } from './meditationRoutes/meditationRoutes'
import { plannerRoutes } from './plannerRoutes/plannerRoutes'
import { reviewRoutes } from './reviewRoutes/reviewRoutes'
import { createSampleData } from './sampleData/sampleData'

const routes: TDemoRoutes = {
  ...accountRoutes,
  ...dashboardRoutes,
  ...financeRoutes,
  ...fitnessRoutes,
  ...focusRoutes,
  ...habitRoutes,
  ...meditationRoutes,
  ...plannerRoutes,
  ...reviewRoutes,
}

/** Answers the app's requests in the browser, so the demo never reaches the real backend. */
export const demoAdapter: AxiosAdapter = async (config) => {
  const { handle, ids } = findRoute(routes, (config.method ?? 'get').toUpperCase(), config.url ?? '')
  const now = new Date()
  const saved = readDemo()
  const state: IDemoState = saved ? JSON.parse(saved) : createSampleData(now)
  const params = Object.fromEntries(
    Object.entries(config.params ?? {})
      .filter(([, value]) => value !== null && value !== undefined)
      .map(([key, value]) => [key, String(value)]),
  )
  const body = (config.data ? JSON.parse(config.data) : {}) as never
  const data = handle({ ids, now, params, state, today: toIsoDay(now) }, body)
  saveDemo(JSON.stringify(state))
  return { config, data, headers: {}, status: 200, statusText: 'OK' }
}
