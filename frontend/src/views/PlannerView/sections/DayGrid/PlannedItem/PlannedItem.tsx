import { Icon } from '@atoms/Icon/Icon'

import { PlanBlock } from '@components/PlanBlock/PlanBlock'

import { ItemMenu } from './ItemMenu/ItemMenu'
import { plannedItemText } from './PlannedItem.consts'
import type { IPlannedItemProps } from './PlannedItem.types'

import styles from './PlannedItem.module.scss'

export const PlannedItem = ({ firstMinute, isToday, onAction, placed }: IPlannedItemProps) => {
  const { item } = placed
  const menuId = `menu-${item.id}`

  if (item.status !== 'PLANNED' && item.status !== 'SKIPPED') {
    return <PlanBlock firstMinute={firstMinute} placed={placed} />
  }

  return (
    <PlanBlock
      aside={
        <span className={styles.options}>
          <Icon name="ellipsis" />
        </span>
      }
      firstMinute={firstMinute}
      placed={placed}
    >
      <button
        aria-label={`${plannedItemText.options} ${item.title}`}
        className={styles.trigger}
        popoverTarget={menuId}
        type="button"
      />
      <ItemMenu id={menuId} isToday={isToday} item={item} onAction={onAction} />
    </PlanBlock>
  )
}
