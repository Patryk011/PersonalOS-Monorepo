import { apiRequest } from '@services/api/apiRequest'

import { useLoad } from '../useLoad/useLoad'
import type { TNewDayTemplate } from './useDayTemplates.types'
import { loadDayTemplates } from './useDayTemplates.utils'

export const useDayTemplates = () => {
  const { data, hasFailed, retry, update } = useLoad(loadDayTemplates)

  const addTemplate = async (template: TNewDayTemplate) => {
    const added = await apiRequest('post', '/api/v1/day-templates', template)
    update((templates) => [added, ...templates])
  }

  return { addTemplate, hasFailed, retry, templates: data }
}
