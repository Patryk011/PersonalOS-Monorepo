import { playerOrigin, youTubeHosts } from './YouTube.consts'

const findVideoId = ({ hostname, pathname, searchParams }: URL) => {
  const [first = '', second = ''] = pathname.split('/').filter(Boolean)
  if (hostname === 'youtu.be') {
    return first
  }
  return first === 'watch' ? searchParams.get('v') : ['embed', 'live', 'shorts'].includes(first) && second
}

export const toPlayerUrl = (link: string) => {
  if (!URL.canParse(link)) {
    return
  }
  const url = new URL(link)
  if (url.protocol !== 'https:' || !youTubeHosts.includes(url.hostname)) {
    return
  }
  const videoId = findVideoId(url)
  if (videoId && /^[\w-]{11}$/.test(videoId)) {
    return `${playerOrigin}/embed/${videoId}?loop=1&playlist=${videoId}`
  }
  const listId = url.searchParams.get('list')
  return listId && /^[\w-]{12,64}$/.test(listId) ? `${playerOrigin}/embed/videoseries?list=${listId}&loop=1` : undefined
}
