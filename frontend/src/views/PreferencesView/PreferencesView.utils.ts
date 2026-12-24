export const toTimezoneOptions = (current: string) =>
  [...new Set([...Intl.supportedValuesOf('timeZone'), current])]
    .toSorted()
    .map((value) => ({ label: value.replaceAll('_', ' '), value }))
