import { axiosInstance } from '@api/axiosInstance/axiosInstance'

import type { TGetAudioTracksResponse } from './audioTracks.api.types'

export const getAudioTracks = () =>
  axiosInstance.get<TGetAudioTracksResponse>('/audio-tracks').then((response) => response.data)
