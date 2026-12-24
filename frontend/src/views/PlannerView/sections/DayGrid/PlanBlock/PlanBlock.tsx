import { cx } from 'class-variance-authority'

import { toneByType } from '@utils/toneByType/toneByType'

import { Icon } from '@ui/Icon/Icon'
import { Typography } from '@ui/Typography/Typography'

import { ItemMenu } from './ItemMenu/ItemMenu'
import { planBlockText } from './PlanBlock.consts'
import type { IPlanBlockProps } from './PlanBlock.types'
import { toActualPercent, toProgressText } from './PlanBlock.utils'
import { planBlockVariants } from './PlanBlock.variants'

import styles from './PlanBlock.module.scss'

export const PlanBlock = ({ isToday, item, onAction, style }: IPlanBlockProps) => {
  const menuId = `menu-${item.id}`
  const hasMenu = item.status === 'PLANNED' || item.status === 'SKIPPED'

  return (
    <li className={planBlockVariants({ status: item.status, tone: toneByType[item.type] })} style={style}>
      {item.status === 'RUNNING' && (
        <div aria-hidden="true" className={styles.actual} style={{ height: `${toActualPercent(item)}%` }} />
      )}
      <div className={styles.content}>
        <div className={styles.text}>
          <Typography as="p" className={styles.line} variant="labelSm">
            {item.title}
          </Typography>
          <Typography as="p" className={cx(styles.line, styles.progress)} hasTabularNumbers variant="labelSm">
            <span className={styles.time}>
              {item.startTime}–{item.endTime},{' '}
            </span>
            {toProgressText(item)}
          </Typography>
        </div>
        {hasMenu && (
          <span className={styles.options}>
            <Icon name="ellipsis" />
          </span>
        )}
      </div>
      {hasMenu && (
        <>
          <button
            aria-label={`${planBlockText.options} ${item.title}`}
            className={styles.trigger}
            popoverTarget={menuId}
            type="button"
          />
          <ItemMenu id={menuId} isToday={isToday} item={item} onAction={onAction} />
        </>
      )}
    </li>
  )
}
