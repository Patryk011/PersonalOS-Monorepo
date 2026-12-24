import type { ITheme } from '../src/theme/theme.types.ts'

const toKebabCase = (key: string) => key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)

const isThemeColor = (value: object): value is { dark: string; light: string } => 'dark' in value && 'light' in value

const toDeclarations = (value: unknown, path: ReadonlyArray<string>): Array<string> => {
  if (typeof value !== 'object' || value === null) {
    return [`  --${path.join('-')}: ${String(value)};`]
  }
  if (isThemeColor(value)) {
    return [`  --${path.join('-')}: light-dark(${value.light}, ${value.dark});`]
  }
  return Object.entries(value).flatMap(([key, child]) => toDeclarations(child, [...path, toKebabCase(key)]))
}

export const buildThemeCss = ({ breakpoints: _breakpoints, ...tokens }: ITheme) =>
  `:root,\n[data-theme] {\n${toDeclarations(tokens, []).join('\n')}\n}\n`

export const buildBreakpointsScss = ({ breakpoints }: ITheme) =>
  `$breakpoints: (\n${Object.entries(breakpoints)
    .map(([name, width]) => `  '${name}': ${width}px,`)
    .join('\n')}\n);\n`
