import { toMinutes } from '@utils/toMinutes/toMinutes'

import { createDayTemplate, getDayTemplates, updateDayTemplate } from '@api/dayTemplates/dayTemplates.api'

import { apiRequest } from '@services/api/apiRequest'

import { incomeName, lunchTitle, normalDayName, rentName } from './useOnboarding.consts'
import type { IDayValues, IMoneyValues, IMonthlyPayment } from './useOnboarding.types'

export const saveNormalDay = async ({ lunchEndTime, lunchStartTime }: IDayValues) => {
  const lunch = {
    durationSeconds: (toMinutes(lunchEndTime) - toMinutes(lunchStartTime)) * 60,
    startTime: lunchStartTime,
    title: lunchTitle,
    type: 'BREAK' as const,
  }
  const template = { defaultTemplate: true, items: [lunch], name: normalDayName }
  const templates = await getDayTemplates()
  const saved = templates.find(({ name }) => name === normalDayName)
  return saved ? updateDayTemplate({ ...template, id: saved.id }) : createDayTemplate(template)
}

const saveIncome = async (payment: IMonthlyPayment) => {
  const sources = await apiRequest('get', '/api/v1/finance/income-sources')
  const saved = sources.find(({ name }) => name === incomeName)
  return saved
    ? apiRequest('patch', '/api/v1/finance/income-sources/{id}', payment, saved.id)
    : apiRequest('post', '/api/v1/finance/income-sources', { ...payment, name: incomeName })
}

const saveRent = async (payment: IMonthlyPayment) => {
  const expenses = await apiRequest('get', '/api/v1/finance/recurring-expenses')
  const saved = expenses.find(({ name }) => name === rentName)
  return saved
    ? apiRequest('patch', '/api/v1/finance/recurring-expenses/{id}', payment, saved.id)
    : apiRequest('post', '/api/v1/finance/recurring-expenses', { ...payment, name: rentName })
}

export const saveMoney = async ({ income, rent }: IMoneyValues) => {
  if (income) {
    await saveIncome(income)
  }
  if (rent) {
    await saveRent(rent)
  }
}
