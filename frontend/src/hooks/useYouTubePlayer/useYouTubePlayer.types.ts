export interface IYouTubePlayer {
  pauseVideo: () => void
  playVideo: () => void
}

export interface IYouTubeApi {
  Player: new (frame: HTMLIFrameElement, options: { events: { onReady: () => void } }) => IYouTubePlayer
}

declare global {
  interface Window {
    onYouTubeIframeAPIReady?: () => void
    YT?: Partial<IYouTubeApi>
  }
}
