import { use } from 'react'

import { MusicContext } from '@providers/MusicProvider/MusicProvider'

export const useMusic = () => use(MusicContext)
