export const formatDistance = (meters: number) =>
  `${(meters / 1000).toLocaleString('en-GB', { useGrouping: false })} km`
