export const toDataAttributes = (values: Record<string, boolean | string | undefined>) =>
  Object.fromEntries(
    Object.entries(values).flatMap(([name, value]) => {
      if (value === undefined || value === false) {
        return []
      }
      return [[`data-${name}`, value === true ? '' : value]]
    }),
  )
