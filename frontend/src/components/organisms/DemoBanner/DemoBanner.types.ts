import type { demoBannerMessages } from './DemoBanner.messages'

export interface IDemoBannerProps {
  messages?: Partial<typeof demoBannerMessages>
}
