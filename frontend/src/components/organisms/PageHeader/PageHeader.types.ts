export interface IPage {
  backHref?: string
  mobileTitle?: string
  title: string
}

export interface IPageHeaderMessages {
  messages?: {
    backToSettings?: string
    notFound?: string
    openProfile?: string
    pauseMusic?: string
    playMusic?: string
    quickAdd?: string
  }
}
