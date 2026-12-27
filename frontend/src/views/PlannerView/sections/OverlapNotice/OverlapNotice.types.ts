import type { TPlanItem, TPlanOverlap } from '@hooks/api/planItems/usePlanner/usePlanner.types'

export interface IOverlapNoticeProps {
  items: ReadonlyArray<TPlanItem>
  overlaps: ReadonlyArray<TPlanOverlap>
}
