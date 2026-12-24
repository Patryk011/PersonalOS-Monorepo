import { apiRequest } from '@services/api/apiRequest'

export const loadDayTemplates = () => apiRequest('get', '/api/v1/day-templates')
