import { apiRequest } from '@services/api/apiRequest'

export const loadProfile = () => apiRequest('get', '/api/v1/me')
