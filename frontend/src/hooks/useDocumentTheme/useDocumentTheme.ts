import { useEffect } from 'react'

import type { TSchemas } from '@api/api.types'

const paintStatusBar = () => {
  const { backgroundColor } = getComputedStyle(document.body)
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.setAttribute('content', backgroundColor))
}

export const useDocumentTheme = (theme?: TSchemas['ThemeMode']) => {
  useEffect(() => {
    if (!theme) {
      return
    }
    if (theme === 'SYSTEM') {
      if (!document.documentElement.dataset.theme) {
        return
      }
      delete document.documentElement.dataset.theme
      localStorage.removeItem('theme')
      paintStatusBar()
      return
    }
    const name = theme.toLowerCase()
    document.documentElement.dataset.theme = name
    localStorage.setItem('theme', name)
    paintStatusBar()
  }, [theme])
}
