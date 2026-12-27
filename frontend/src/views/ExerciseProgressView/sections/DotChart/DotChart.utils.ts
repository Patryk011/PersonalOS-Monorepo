import { largestStep, mostGaps, smallerSteps } from './DotChart.consts'

const toRange = (values: ReadonlyArray<number>, step: number) => {
  const bottom = Math.max(Math.floor(Math.min(...values) / step) - 1, 0) * step
  return { bottom, gaps: Math.ceil(Math.max(...values) / step) + 1 - bottom / step }
}

export const toScale = (values: ReadonlyArray<number>) => {
  const step = smallerSteps.find((smaller) => toRange(values, smaller).gaps <= mostGaps) ?? largestStep
  const { bottom, gaps } = toRange(values, step)
  return {
    lines: Array.from({ length: gaps + 1 }, (_, index) => bottom + index * step),
    toPercent: (value: number) => ((value - bottom) / (gaps * step)) * 100,
  }
}
