import { axiosInstance } from '@api/axiosInstance/axiosInstance'

import type {
  TCreateIncomeSourceParams,
  TCreateIncomeSourceResponse,
  TDeleteIncomeSourceParams,
  TGetIncomeSourcesResponse,
  TUpdateIncomeSourceParams,
  TUpdateIncomeSourceResponse,
} from './incomeSources.api.types'

export const getIncomeSources = () =>
  axiosInstance.get<TGetIncomeSourcesResponse>('/finance/income-sources').then((response) => response.data)

export const createIncomeSource = (params: TCreateIncomeSourceParams) =>
  axiosInstance.post<TCreateIncomeSourceResponse>('/finance/income-sources', params).then((response) => response.data)

export const updateIncomeSource = ({ id, ...params }: TUpdateIncomeSourceParams) =>
  axiosInstance
    .patch<TUpdateIncomeSourceResponse>(`/finance/income-sources/${id}`, params)
    .then((response) => response.data)

export const deleteIncomeSource = ({ id }: TDeleteIncomeSourceParams) =>
  axiosInstance.delete(`/finance/income-sources/${id}`).then(() => undefined)
