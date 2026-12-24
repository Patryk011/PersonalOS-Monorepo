import { useState } from 'react'

import { Button } from '@ui/Button/Button'
import { Checkbox } from '@ui/Checkbox/Checkbox'
import { Icon } from '@ui/Icon/Icon'
import { Typography } from '@ui/Typography/Typography'

import { ChooseTaskDialog } from '../ChooseTaskDialog/ChooseTaskDialog'
import { focusTaskText } from './FocusTask.consts'
import type { IFocusTaskProps } from './FocusTask.types'

import styles from './FocusTask.module.scss'

export const FocusTask = ({ links, onChoose, onToggle, task }: IFocusTaskProps) => {
  const [isChoosing, setIsChoosing] = useState(false)

  const { isDone, linkId, stage, title } = task

  if (!title && (stage !== 'next' || links.length === 0)) {
    return null
  }

  if (stage === 'worked') {
    return (
      <section aria-label={focusTaskText.title} className={styles.focusTask}>
        <Checkbox checked={isDone} id="focus-task" onChange={onToggle} />
        <Typography as="label" className={styles.title} htmlFor="focus-task" variant="labelMd">
          {title}
        </Typography>
        <Typography tone="secondary" variant="bodySm">
          {isDone ? focusTaskText.done : focusTaskText.checkOff}
        </Typography>
      </section>
    )
  }

  return (
    <section aria-label={focusTaskText.title} className={styles.focusTask}>
      <Icon className={styles.icon} name="list-todo" />
      <Typography
        as="p"
        className={styles.title}
        tone={title ? undefined : 'secondary'}
        variant={title ? 'labelMd' : 'bodyMd'}
      >
        {title ?? focusTaskText.empty}
      </Typography>
      {stage === 'next' && (
        <>
          <Button onClick={() => setIsChoosing(true)} variant="ghost">
            {focusTaskText.change}
          </Button>
          <ChooseTaskDialog
            isOpen={isChoosing}
            linkId={linkId}
            links={links}
            onChoose={onChoose}
            onClose={() => setIsChoosing(false)}
          />
        </>
      )}
    </section>
  )
}
