'use client'

import { useRef } from 'react'

import Link from 'next/link'

import { Button } from '@atoms/Button/Button'
import { Icon } from '@atoms/Icon/Icon'
import { Typography } from '@atoms/Typography/Typography'

import { actionMenuMessages } from './ActionMenu.messages'
import type { IActionMenuProps, IMenuAction } from './ActionMenu.types'

import styles from './ActionMenu.module.scss'

export const ActionMenu = <TAction extends IMenuAction>({
  actions,
  id,
  messages,
  onOpen,
  onSelect,
  summary,
  title,
}: IActionMenuProps<TAction>) => {
  const menu = useRef<HTMLElement>(null)

  const { close } = { ...actionMenuMessages, ...messages }

  const handleClose = () => menu.current?.hidePopover()

  const handleSelect = (action: TAction) => {
    handleClose()
    onSelect(action)
  }

  return (
    <section
      aria-label={title}
      className={styles.actionMenu}
      id={id}
      onToggle={(event) => event.newState === 'open' && onOpen?.()}
      popover="auto"
      ref={menu}
    >
      <div className={styles.header}>
        <Typography as="h2" variant="headingMd">
          {title}
        </Typography>
        <Button icon="x" isIconOnly onClick={handleClose} variant="ghost">
          {close}
        </Button>
      </div>
      {summary && (
        <Typography as="p" className={styles.summary} tone="secondary" variant="bodyMd">
          {summary}
        </Typography>
      )}
      <ul>
        {actions.map((action) => {
          const { href, icon, label, note, tone } = action
          const content = (
            <>
              <Icon name={icon} tone={tone} />
              <Typography variant="labelMd">{label}</Typography>
              {note && (
                <Typography className={styles.note} tone="secondary" variant="bodySm">
                  {note}
                </Typography>
              )}
            </>
          )

          return (
            <li className={styles.row} key={action.id}>
              {href ? (
                <Link className={styles.action} href={href} onClick={handleClose}>
                  {content}
                </Link>
              ) : (
                <button className={styles.action} onClick={() => handleSelect(action)} type="button">
                  {content}
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
