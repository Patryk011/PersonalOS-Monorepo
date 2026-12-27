import { useState } from 'react'

import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { Button } from '@atoms/Button/Button'
import { Icon } from '@atoms/Icon/Icon'
import { Typography } from '@atoms/Typography/Typography'

import { Dialog } from '@components/Dialog/Dialog'
import { Section } from '@components/Section/Section'
import { WorkoutForm } from '@components/WorkoutForm/WorkoutForm'

import { logStartText } from './LogStart.consts'
import type { ILogOption, ILogStartProps } from './LogStart.types'
import { findRepeat, toLogOptions } from './LogStart.utils'

import styles from './LogStart.module.scss'

export const LogStart = ({ log, onLogActivity, onRepeat, onStart, onStartEmpty, today }: ILogStartProps) => {
  const [activity, setActivity] = useState<string>()

  const options = toLogOptions(log, today)
  const repeat = findRepeat(options, log.workouts)
  const isLogging = activity !== undefined

  const closeActivity = () => setActivity(undefined)

  const handleChoose = ({ kind, title }: ILogOption) => (kind === 'OTHER' ? setActivity(title) : onStart(title))

  return (
    <>
      <section aria-labelledby="log-title" className={styles.start}>
        <Typography as="h2" id="log-title" variant="headingXl">
          {logStartText.title}
        </Typography>
        {log.week.weekLoadPercent < 100 && (
          <Typography as="p" variant="bodyMd">
            {`${logStartText.deload} ${log.week.weekLoadPercent}% of the usual weight.`}
          </Typography>
        )}
        {repeat && (
          <>
            <Button icon="repeat" onClick={() => onRepeat(repeat.title)}>
              {`Repeat last ${repeat.title.toLowerCase()}`}
            </Button>
            <Typography as="p" tone="secondary" variant="bodyMd">
              {`Copies the exercises and weights from ${repeat.day}. You can change any set.`}
            </Typography>
          </>
        )}
      </section>
      {options.length > 0 && (
        <Section id="log-plan" title={logStartText.plan}>
          <ul>
            {options.map((option) => (
              <li className={styles.option} key={option.title}>
                <div>
                  <button className={styles.trigger} onClick={() => handleChoose(option)} type="button">
                    <Typography variant="labelMd">{option.title}</Typography>
                  </button>
                  <Typography as="p" tone="secondary" variant="bodySm">
                    {option.detail}
                  </Typography>
                </div>
                <Icon name="chevron-right" size="sm" />
              </li>
            ))}
          </ul>
        </Section>
      )}
      <div className={styles.actions}>
        <Button icon="plus" onClick={onStartEmpty} variant="secondary">
          {logStartText.empty}
        </Button>
        <Button onClick={() => setActivity('')} variant="secondary">
          {logStartText.otherActivity}
        </Button>
      </div>
      <Dialog id="activity" isOpen={isLogging} onClose={closeActivity} title={logStartText.activityTitle}>
        <WorkoutForm
          activity={activity}
          messages={{ save: 'Save activity' }}
          onSave={onLogActivity}
          secondaryAction={
            <Button onClick={closeActivity} variant="secondary">
              {logStartText.cancel}
            </Button>
          }
          today={toIsoDay(today)}
        />
      </Dialog>
    </>
  )
}
