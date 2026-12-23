export const joinClassNames = (...classNames: ReadonlyArray<string | undefined>) => classNames.filter(Boolean).join(' ')
