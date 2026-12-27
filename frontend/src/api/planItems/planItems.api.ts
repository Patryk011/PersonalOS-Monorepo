import { axiosInstance } from '@api/axiosInstance/axiosInstance'

import type {
  TCreatePlanItemParams,
  TCreatePlanItemResponse,
  TDeletePlanItemParams,
  TGetPlanItemsParams,
  TGetPlanItemsResponse,
  TImportPlanItemsParams,
  TImportPlanItemsResponse,
  TUpdatePlanItemParams,
  TUpdatePlanItemResponse,
} from './planItems.api.types'

export const getPlanItems = (params?: TGetPlanItemsParams) =>
  axiosInstance.get<TGetPlanItemsResponse>('/plan-items', { params }).then((response) => response.data)

export const createPlanItem = (params: TCreatePlanItemParams) =>
  axiosInstance.post<TCreatePlanItemResponse>('/plan-items', params).then((response) => response.data)

export const updatePlanItem = ({ id, ...params }: TUpdatePlanItemParams) =>
  axiosInstance.patch<TUpdatePlanItemResponse>(`/plan-items/${id}`, params).then((response) => response.data)

export const deletePlanItem = ({ id }: TDeletePlanItemParams) =>
  axiosInstance.delete(`/plan-items/${id}`).then(() => undefined)

export const importPlanItems = (params: TImportPlanItemsParams) =>
  axiosInstance.post<TImportPlanItemsResponse>('/plan-items/import', params).then((response) => response.data)
