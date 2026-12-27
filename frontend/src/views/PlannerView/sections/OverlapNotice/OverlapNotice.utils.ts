import { formatDuration } from '@utils/formatDuration/formatDuration'

import type { TPlanItem, TPlanOverlap } from '@hooks/api/planItems/usePlanner/usePlanner.types'

export const toOverlapText = (
  { firstItemId, overlapSeconds, secondItemId }: TPlanOverlap,
  items: ReadonlyArray<Pick<TPlanItem, 'id' | 'title'>>,
) => {
  const findTitle = (itemId: string) => items.find(({ id }) => id === itemId)?.title
  return `${findTitle(secondItemId)} overlaps ${findTitle(firstItemId)} by ${formatDuration(overlapSeconds)}.`
}
