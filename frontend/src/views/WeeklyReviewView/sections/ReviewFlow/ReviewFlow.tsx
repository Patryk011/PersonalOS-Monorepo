import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import { useRouter } from 'next/navigation'

import { useWeeklyReview } from '@hooks/api/reviews/useWeeklyReview/useWeeklyReview'
import type { TReflection } from '@hooks/api/reviews/useWeeklyReview/useWeeklyReview.types'

import { Typography } from '@atoms/Typography/Typography'

import { LoadFailure } from '@molecules/LoadFailure/LoadFailure'

import { NextWeek } from '../NextWeek/NextWeek'
import { Reflection } from '../Reflection/Reflection'
import { WeekNumbers } from '../WeekNumbers/WeekNumbers'
import { reviewFlowText } from './ReviewFlow.consts'
import type { IReviewFlowProps } from './ReviewFlow.types'
import { toSteps } from './ReviewFlow.utils'

import styles from './ReviewFlow.module.scss'

export const ReviewFlow = ({ weekStart }: IReviewFlowProps) => {
  const router = useRouter()
  const flowRef = useRef<HTMLElement>(null)
  const { finishReview, hasFailed, retry, review, saveReflection } = useWeeklyReview(weekStart)
  const [step, setStep] = useState(0)

  const openStep = (next: number) => {
    flushSync(() => setStep(next))
    flowRef.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }

  const handleReflection = async (reflection: TReflection) => {
    await saveReflection(reflection)
    openStep(2)
  }

  const handleFinish = (priorities: Array<string>) =>
    finishReview(priorities, {
      onSuccess: ({ nextWeekStart }) => router.push(`/planner?date=${nextWeekStart}`),
    })

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }

  if (!review) {
    return (
      <div aria-busy="true" className={styles.reviewFlow}>
        <Typography as="p" tone="secondary" variant="bodyMd">
          {reviewFlowText.loading}
        </Typography>
        <div className={styles.block} />
      </div>
    )
  }

  const current = toSteps(review)[step]

  return (
    <section aria-label={current?.position} className={styles.reviewFlow} ref={flowRef} tabIndex={-1}>
      <div>
        <Typography as="p" hasTabularNumbers tone="secondary" variant="bodyMd">
          {current?.position}
        </Typography>
        <Typography as="h2" variant="headingXl">
          {current?.title}
        </Typography>
        <Typography as="p" tone="secondary" variant="bodyMd">
          {current?.description}
        </Typography>
      </div>
      <div hidden={step !== 0}>
        <WeekNumbers onContinue={() => openStep(1)} review={review} />
      </div>
      <div className={styles.step} hidden={step !== 1}>
        <Reflection onBack={() => openStep(0)} onSave={handleReflection} review={review} />
      </div>
      <div className={styles.step} hidden={step !== 2}>
        <NextWeek onBack={() => openStep(1)} onSave={handleFinish} review={review} />
      </div>
    </section>
  )
}
