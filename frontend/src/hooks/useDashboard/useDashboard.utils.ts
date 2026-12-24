import { apiRequest } from '@services/api/apiRequest'

export const loadDashboard = () => apiRequest('get', '/api/v1/dashboard')
