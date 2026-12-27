import type { ISheetRow, TSheetCell } from '@utils/readSheet/readSheet.types'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'
import { toMinutes } from '@utils/toMinutes/toMinutes'
import { toTime } from '@utils/toTime/toTime'

import type { TSchemas } from '@api/api.types'

import type { TPlanImportResult } from '@hooks/api/planItems/usePlanner/usePlanner.types'

import { longestTitle, typeOptions } from '../../ItemDialog/ItemForm/ItemForm.consts'
import { longestDetail, planColumns, rowProblemText } from './ImportForm.consts'
import type { IDateRange, ISheetPlan, TImportItem, TImportPeriod, TPlanColumn } from './ImportForm.types'

const dayMinutes = 24 * 60
const shortestMinutes = 5

const toPlainText = (cell: TSheetCell | undefined) => String(cell ?? '').trim()

const countItems = (count: number) => `${count} ${count === 1 ? 'item' : 'items'}`

const countRows = (count: number) => `${count} ${count === 1 ? 'row' : 'rows'}`

export const toRange = (day: Date, period: TImportPeriod, weekStartsOn: TSchemas['WeekStartDay']): IDateRange => {
  const [year, month, date] = [day.getFullYear(), day.getMonth(), day.getDate()]
  const weekStart = date - ((day.getDay() - (weekStartsOn === 'SUNDAY' ? 0 : 1) + 7) % 7)
  const ranges: Record<TImportPeriod, IDateRange> = {
    day: { from: day, to: day },
    month: { from: new Date(year, month, 1), to: new Date(year, month + 1, 0) },
    week: { from: new Date(year, month, weekStart), to: new Date(year, month, weekStart + 6) },
    year: { from: new Date(year, 0, 1), to: new Date(year, 11, 31) },
  }
  return ranges[period]
}

export const formatRange = ({ from, to }: IDateRange) =>
  new Intl.DateTimeFormat('en-GB', { dateStyle: 'long' }).formatRange(from, to)

const toDay = (cell: TSheetCell | undefined) => {
  if (typeof cell === 'number') {
    return cell >= 1 && cell < 100000 ? toIsoDay(new Date(1899, 11, 30 + Math.floor(cell))) : undefined
  }
  const [year = 0, month = 0, date = 0] = toPlainText(cell)
    .replace(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/, '$3-$2-$1')
    .split('-')
    .map(Number)
  const day = new Date(year, month - 1, date)
  return year > 999 && day.getMonth() === month - 1 && day.getDate() === date ? toIsoDay(day) : undefined
}

const toMinuteOfDay = (cell: TSheetCell | undefined) => {
  if (typeof cell === 'number') {
    return cell >= 0 && cell < 1 ? Math.round(cell * dayMinutes) % dayMinutes : undefined
  }
  const time = toPlainText(cell).padStart(5, '0')
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(time) ? toMinutes(time) : undefined
}

const toType = (cell: TSheetCell | undefined) => {
  const name = toPlainText(cell).toLowerCase()
  return name ? typeOptions.find(({ label }) => label.toLowerCase() === name)?.value : 'TASK'
}

const toItem = (
  cells: Record<TPlanColumn, TSheetCell | undefined>,
  onlyDay: string | undefined,
): keyof typeof rowProblemText | TImportItem => {
  const date = toPlainText(cells.date) ? toDay(cells.date) : onlyDay
  const start = toMinuteOfDay(cells.start)
  const end = toMinuteOfDay(cells.end)
  const title = toPlainText(cells.title)
  const type = toType(cells.type)
  const detail = toPlainText(cells.details)

  if (!date) {
    return 'date'
  }
  if (start === undefined) {
    return 'start'
  }
  if (end === undefined) {
    return 'end'
  }
  const minutes = (end - start + dayMinutes) % dayMinutes
  if (minutes < shortestMinutes) {
    return 'length'
  }
  if (!title || title.length > longestTitle) {
    return 'title'
  }
  if (!type) {
    return 'type'
  }
  if (detail.length > longestDetail) {
    return 'details'
  }
  return { date, detail: detail || null, durationSeconds: minutes * 60, startTime: toTime(start), title, type }
}

export const toSheetPlan = (rows: ReadonlyArray<ISheetRow>, range: IDateRange): ISheetPlan | undefined => {
  const from = toIsoDay(range.from)
  const to = toIsoDay(range.to)
  const names = rows.map(({ cells }) => Array.from(cells, (cell) => toPlainText(cell).toLowerCase()))
  const headerIndex = names.findIndex((row) => ['end', 'start', 'title'].every((name) => row.includes(name)))
  const header = names[headerIndex]
  if (!header || (from !== to && !header.includes('date'))) {
    return undefined
  }

  const results = rows
    .slice(headerIndex + 1)
    .filter(({ cells }) => planColumns.some((column) => toPlainText(cells[header.indexOf(column)])))
    .map(({ cells, number }) => {
      const values = Object.fromEntries(planColumns.map((column) => [column, cells[header.indexOf(column)]]))
      const result = toItem(values as Record<TPlanColumn, TSheetCell | undefined>, from === to ? from : undefined)
      return typeof result === 'string' ? `Row ${number}: ${rowProblemText[result]}.` : result
    })
  const read = results.filter((result) => typeof result !== 'string')
  const items = read.filter(({ date }) => date >= from && date <= to)

  return {
    items,
    outsideCount: read.length - items.length,
    problems: results.filter((result) => typeof result === 'string'),
  }
}

export const describePlan = ({ items, outsideCount, problems }: ISheetPlan) => {
  const dayCount = new Set(items.map(({ date }) => date)).size
  return [
    `${countItems(items.length)} on ${dayCount} ${dayCount === 1 ? 'day' : 'days'} ready to import.`,
    outsideCount > 0 && `${countRows(outsideCount)} outside this period will be left out.`,
    problems.length > 0 && `${countRows(problems.length)} with a problem will be left out:`,
  ].filter((line) => line !== false)
}

export const describeResult = ({ createdCount, replacedCount }: TPlanImportResult) =>
  [`${countItems(createdCount)} added.`, replacedCount > 0 && `${countItems(replacedCount)} replaced.`]
    .filter(Boolean)
    .join(' ')

export const describeMore = (count: number) => `And ${countRows(count)} more.`
