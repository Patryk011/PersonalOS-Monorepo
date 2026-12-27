import type { offlineBannerMessages } from './OfflineBanner.messages'

export interface IOfflineBannerProps {
  messages?: Partial<typeof offlineBannerMessages>
}
