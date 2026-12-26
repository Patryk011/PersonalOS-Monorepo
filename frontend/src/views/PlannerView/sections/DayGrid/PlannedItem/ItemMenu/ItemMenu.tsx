import { useRef } from 'react'

import { Button } from '@ui/Button/Button'
import { Icon } from '@ui/Icon/Icon'
import { Typography } from '@ui/Typography/Typography'

import type { TItemAction } from '../../../../PlannerView.types'
import { itemMenuText } from './ItemMenu.consts'
import type { IItemMenuProps } from './ItemMenu.types'
import { toItemActions, toItemSummary } from './ItemMenu.utils'

import styles from './ItemMenu.module.scss'

export const ItemMenu = ({ id, isToday, item, onAction }: IItemMenuProps) => {
  const menu = useRef<HTMLElement>(null)

  const handleClose = () => menu.current?.hidePopover()

  const handleSelect = (action: TItemAction) => {
    handleClose()
    onAction(action, item)
  }

  return (
    <section aria-label={item.title} className={styles.itemMenu} id={id} popover="auto" ref={menu}>
      <div className={styles.header}>
        <Typography as="h2" variant="headingMd">
          {item.title}
        </Typography>
        <Button icon="x" isIconOnly onClick={handleClose} variant="ghost">
          {itemMenuText.close}
        </Button>
      </div>
      <Typography as="p" className={styles.summary} tone="secondary" variant="bodyMd">
        {toItemSummary(item)}
      </Typography>
      <ul>
        {toItemActions(item, isToday).map(({ action, icon, label, note }) => (
          <li className={styles.row} key={action}>
            <button className={styles.action} onClick={() => handleSelect(action)} type="button">
              <Icon name={icon} />
              <Typography variant="labelMd">{label}</Typography>
              {note && (
                <Typography className={styles.note} tone="secondary" variant="bodySm">
                  {note}
                </Typography>
              )}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
