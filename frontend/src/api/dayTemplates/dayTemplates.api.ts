import { axiosInstance } from '@api/axiosInstance/axiosInstance'

import type {
  TApplyDayTemplateParams,
  TApplyDayTemplateResponse,
  TCreateDayTemplateParams,
  TCreateDayTemplateResponse,
  TGetDayTemplatesResponse,
  TUpdateDayTemplateParams,
  TUpdateDayTemplateResponse,
} from './dayTemplates.api.types'

export const getDayTemplates = () =>
  axiosInstance.get<TGetDayTemplatesResponse>('/day-templates').then((response) => response.data)

export const createDayTemplate = (params: TCreateDayTemplateParams) =>
  axiosInstance.post<TCreateDayTemplateResponse>('/day-templates', params).then((response) => response.data)

export const updateDayTemplate = ({ id, ...params }: TUpdateDayTemplateParams) =>
  axiosInstance.put<TUpdateDayTemplateResponse>(`/day-templates/${id}`, params).then((response) => response.data)

export const applyDayTemplate = ({ id, ...params }: TApplyDayTemplateParams) =>
  axiosInstance.post<TApplyDayTemplateResponse>(`/day-templates/${id}/apply`, params).then((response) => response.data)
