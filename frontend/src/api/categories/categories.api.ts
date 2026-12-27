import { axiosInstance } from '@api/axiosInstance/axiosInstance'

import type {
  TCreateCategoryParams,
  TCreateCategoryResponse,
  TDeleteCategoryParams,
  TGetCategoriesResponse,
  TSaveBudgetParams,
  TUpdateCategoryParams,
  TUpdateCategoryResponse,
} from './categories.api.types'

export const getCategories = () =>
  axiosInstance.get<TGetCategoriesResponse>('/finance/categories').then((response) => response.data)

export const createCategory = (params: TCreateCategoryParams) =>
  axiosInstance.post<TCreateCategoryResponse>('/finance/categories', params).then((response) => response.data)

export const updateCategory = ({ id, ...params }: TUpdateCategoryParams) =>
  axiosInstance.patch<TUpdateCategoryResponse>(`/finance/categories/${id}`, params).then((response) => response.data)

export const deleteCategory = ({ id }: TDeleteCategoryParams) =>
  axiosInstance.delete(`/finance/categories/${id}`).then(() => undefined)

export const saveBudget = (params: TSaveBudgetParams) =>
  axiosInstance.put('/finance/budgets', params).then(() => undefined)
