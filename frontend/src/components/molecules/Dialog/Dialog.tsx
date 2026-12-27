'use client'

import { useEffect, useRef } from 'react'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { dialogMessages } from './Dialog.messages'
import type { IDialogProps } from './Dialog.types'

import styles from './Dialog.module.scss'

export const Dialog = ({ children, id, isOpen, messages, onClose, title }: IDialogProps) => {
  const dialog = useRef<HTMLDialogElement>(null)

  const { close } = { ...dialogMessages, ...messages }

  useEffect(() => {
    if (!isOpen) {
      dialog.current?.close()
      return
    }
    dialog.current?.showModal()
    dialog.current?.querySelector<HTMLElement>('input:not([type="radio"]), select')?.focus()
  }, [isOpen])

  return (
    <dialog aria-labelledby={`${id}-title`} className={styles.dialog} id={id} onClose={onClose} ref={dialog}>
      {isOpen && (
        <div className={styles.content}>
          <div className={styles.header}>
            <Typography as="h2" id={`${id}-title`} variant="headingMd">
              {title}
            </Typography>
            <Button icon="x" isIconOnly onClick={onClose} variant="ghost">
              {close}
            </Button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  )
}
