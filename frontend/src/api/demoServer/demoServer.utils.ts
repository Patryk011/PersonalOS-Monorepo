import { AxiosError, type AxiosResponse } from 'axios'

import { addDays } from '@utils/addDays/addDays'
import { findWeekStart } from '@utils/findWeekStart/findWeekStart'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import type { TDemoRoutes, TWeekStart } from './demoServer.types'

export const toProblem = (status: number, code: string, detail: string) =>
  new AxiosError(detail, code, undefined, undefined, { data: { code, detail }, status } as AxiosResponse)

export const findRoute = (routes: TDemoRoutes, method: string, path: string) => {
  const parts = path.split('/')
  const match = Object.entries(routes).find(([route]) => {
    const [routeMethod, routePath = ''] = route.split(' ')
    const routeParts = routePath.split('/')
    return (
      routeMethod === method &&
      routeParts.length === parts.length &&
      routeParts.every((part, index) => part.startsWith(':') || part === parts[index])
    )
  })
  if (!match) {
    throw toProblem(404, 'NOT_IN_DEMO', 'This is not part of the demo.')
  }
  const [route, handle] = match
  const ids = route
    .slice(method.length + 1)
    .split('/')
    .flatMap((part, index) => (part.startsWith(':') ? (parts[index] ?? []) : []))
  return { handle, ids }
}

export const findById = <TItem extends { id: string }>(items: ReadonlyArray<TItem>, id?: null | string) => {
  const item = items.find((candidate) => candidate.id === id)
  if (!item) {
    throw toProblem(404, 'NOT_FOUND', 'This entry no longer exists.')
  }
  return item
}

export const removeById = (items: Array<{ id: string }>, id?: string) => {
  items.splice(items.indexOf(findById(items, id)), 1)
}

export const toText = (text?: null | string) => text?.trim() || null

/** Like the backend: a missing value keeps the old one and an empty text clears it. */
export const applyChanges = <TItem extends object>(
  item: TItem,
  changes: { [TKey in keyof TItem]?: null | TItem[TKey] },
) =>
  Object.assign(
    item,
    Object.fromEntries(
      Object.entries(changes)
        .filter(([, value]) => value !== null && value !== undefined)
        .map(([key, value]) => [key, typeof value === 'string' ? toText(value) : value]),
    ),
  )

export const sumOf = <TItem>(items: ReadonlyArray<TItem>, read: (item: TItem) => number) =>
  items.reduce((sum, item) => sum + read(item), 0)

export const compareText = (first: string, second: string) => Number(first > second) - Number(first < second)

// shortcut: days and times follow the browser's time zone, also after another zone is chosen in the demo's settings
export const toDate = (day: string) => new Date(`${day}T00:00`)

export const toInstant = (day: string, time: string) => new Date(`${day}T${time}`).toISOString()

export const addSeconds = (instant: string, seconds: number) =>
  new Date(Date.parse(instant) + seconds * 1000).toISOString()

export const moveDay = (day: string, count: number) => toIsoDay(addDays(toDate(day), count))

export const listDays = (from: string, to: string) => {
  const count = Math.round((toDate(to).getTime() - toDate(from).getTime()) / 86_400_000) + 1
  return Array.from({ length: Math.max(count, 0) }, (_, index) => moveDay(from, index))
}

export const toWeekStart = (day: string, weekStartsOn: TWeekStart) => toIsoDay(findWeekStart(toDate(day), weekStartsOn))

/** 1 is Monday and 7 is Sunday. */
export const toDayOfWeek = (day: string) => toDate(day).getDay() || 7

export const isWithin = (day: string, from: string, to: string) => day >= from && day <= to

export const moveMonth = (month: string, count: number) => {
  const date = toDate(`${month}-01`)
  return toIsoDay(new Date(date.getFullYear(), date.getMonth() + count, 1)).slice(0, 7)
}

export const toMonthEnd = (month: string) => moveDay(`${moveMonth(month, 1)}-01`, -1)
