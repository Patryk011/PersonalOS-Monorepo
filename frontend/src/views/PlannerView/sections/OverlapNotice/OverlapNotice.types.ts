import type { TPlanItem, TPlanOverlap } from '@hooks/usePlanner/usePlanner.types'

export interface IOverlapNoticeProps {
  items: ReadonlyArray<TPlanItem>
  overlaps: ReadonlyArray<TPlanOverlap>
}
