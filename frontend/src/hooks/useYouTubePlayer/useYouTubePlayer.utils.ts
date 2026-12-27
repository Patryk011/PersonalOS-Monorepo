import { apiHref } from './useYouTubePlayer.consts'
import type { IYouTubeApi } from './useYouTubePlayer.types'

export const loadPlayerClass = () =>
  new Promise<IYouTubeApi['Player']>((resolve, reject) => {
    const resolveLoaded = () => window.YT?.Player && resolve(window.YT.Player)
    if (window.YT?.Player) {
      resolveLoaded()
      return
    }
    window.onYouTubeIframeAPIReady = resolveLoaded
    const script = document.createElement('script')
    script.addEventListener('error', reject)
    script.src = apiHref
    document.head.append(script)
  })

export const isMostlyVisible = ({ bottom, height, top }: Pick<DOMRect, 'bottom' | 'height' | 'top'>, screen: number) =>
  Math.min(bottom, screen) - Math.max(top, 0) > height / 2
