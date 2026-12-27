import type { TApiArguments, TApiMethod, TApiPath, TApiResult } from '@api/api.types'
import { axiosInstance } from '@api/axiosInstance/axiosInstance'

// TODO: remove when every hook uses the functions from src/api.
export const apiRequest = async <TMethod extends TApiMethod, TPath extends TApiPath<TMethod>>(
  method: TMethod,
  path: TPath,
  ...[input, ids = '']: TApiArguments<TMethod, TPath>
): Promise<TApiResult<TMethod, TPath>> => {
  const url = [ids].flat().reduce<string>((filled, id) => filled.replace(/\{\w+\}/, () => id), path)
  const { data } = await axiosInstance.request({
    method,
    [method === 'get' ? 'params' : 'data']: input,
    url: url.replace('/api/v1', ''),
  })
  return data
}
