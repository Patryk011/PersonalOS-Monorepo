import { Icon } from '@ui/Icon/Icon'
import { Typography } from '@ui/Typography/Typography'

import { unsavedToastMessages } from './UnsavedToast.messages'
import type { IUnsavedToastProps } from './UnsavedToast.types'

import styles from './UnsavedToast.module.scss'

export const UnsavedToast = ({ messages, onRetry }: IUnsavedToastProps) => {
  const { retry, unsaved } = { ...unsavedToastMessages, ...messages }

  return (
    <div className={styles.toast} role="alert">
      <Icon name="circle-alert" size="sm" />
      <Typography variant="bodyMd">{unsaved}</Typography>
      <button className={styles.retry} onClick={onRetry} type="button">
        <Typography variant="labelMd">{retry}</Typography>
      </button>
    </div>
  )
}
