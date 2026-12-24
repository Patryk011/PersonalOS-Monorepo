import { useEffect } from 'react'

import type { TSchemas } from '@services/api/api.types'

export const useDocumentTheme = (theme?: TSchemas['ThemeMode']) => {
  useEffect(() => {
    if (!theme) {
      return
    }
    if (theme === 'SYSTEM') {
      delete document.documentElement.dataset.theme
      localStorage.removeItem('theme')
      return
    }
    const name = theme.toLowerCase()
    document.documentElement.dataset.theme = name
    localStorage.setItem('theme', name)
  }, [theme])
}
