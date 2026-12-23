import { expect, test } from 'vitest'

import { theme } from '@theme/theme'

import { buildBreakpointsScss, buildThemeCss } from '../scripts/buildThemeCss'

test('theme values become CSS variables named after their path', () => {
  const css = buildThemeCss(theme)

  expect(css).toContain('--colors-text-secondary: light-dark(#5c6266, #a0a7ab);')
  expect(css).toContain('--spacing-8: 0.5rem;')
  expect(css).toContain('--sizes-control-xl: 2.5rem;')
  expect(css).toContain('--typography-variants-heading-xl-font-size-md: 2rem;')
  expect(css).not.toContain('breakpoints')
})

test('breakpoints become an SCSS map', () => {
  expect(buildBreakpointsScss(theme)).toContain("'md': 768px,")
})
