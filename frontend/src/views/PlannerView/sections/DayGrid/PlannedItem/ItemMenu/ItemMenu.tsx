import { ActionMenu } from '@components/ActionMenu/ActionMenu'

import type { IItemMenuProps } from './ItemMenu.types'
import { toItemActions, toItemSummary } from './ItemMenu.utils'

export const ItemMenu = ({ id, isToday, item, onAction }: IItemMenuProps) => (
  <ActionMenu
    actions={toItemActions(item, isToday)}
    id={id}
    onSelect={({ id: action }) => onAction(action, item)}
    summary={toItemSummary(item)}
    title={item.title}
  />
)
