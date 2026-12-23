import { writeFileSync } from 'node:fs'

import { theme } from '../src/theme/theme.ts'
import { buildBreakpointsScss, buildThemeCss } from './buildThemeCss.ts'

const themeFolder = new URL('../src/theme/', import.meta.url)

writeFileSync(new URL('theme.css', themeFolder), buildThemeCss(theme))
writeFileSync(new URL('_breakpoints.scss', themeFolder), buildBreakpointsScss(theme))
