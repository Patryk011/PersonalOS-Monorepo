'use client'

import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import { useRouter } from 'next/navigation'

import { useOnboarding } from '@hooks/useOnboarding/useOnboarding'

import { BrandMark } from '@atoms/BrandMark/BrandMark'
import { Typography } from '@atoms/Typography/Typography'

import { LoadFailure } from '@molecules/LoadFailure/LoadFailure'
import { UnsavedToast } from '@molecules/UnsavedToast/UnsavedToast'

import { onboardingText } from './OnboardingView.consts'
import { toSteps } from './OnboardingView.utils'
import { AreasStep } from './sections/AreasStep/AreasStep'
import { DayStep } from './sections/DayStep/DayStep'
import { FocusStep } from './sections/FocusStep/FocusStep'
import { MoneyStep } from './sections/MoneyStep/MoneyStep'

import styles from './OnboardingView.module.scss'

export const OnboardingView = () => {
  const router = useRouter()
  const contentRef = useRef<HTMLElement>(null)
  const { finishSetup, hasFailed, retry, saveAreas, saveDay, saveFocus, saveMoney, settings, skipSetup, unsaved } =
    useOnboarding()
  const [position, setPosition] = useState(0)

  const steps = toSteps(settings?.enabledModules ?? [])
  const step = steps[position]
  const isLast = position === steps.length - 1

  const openDashboard = () => router.replace('/dashboard')

  const openNextStep = () => {
    flushSync(() => setPosition(position + 1))
    contentRef.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }

  const toStepProps = <TValues,>(save: (values: TValues) => Promise<unknown>) => ({
    onSave: async (values: TValues) => {
      await save(values)
      if (isLast) {
        await finishSetup(undefined, { onSuccess: openDashboard })
        return
      }
      openNextStep()
    },
    onSkip: () => (isLast ? skipSetup(openDashboard) : openNextStep()),
    submitLabel: isLast ? onboardingText.finish : onboardingText.continue,
  })

  return (
    <div className={styles.onboarding}>
      <div className={styles.header}>
        <div className={styles.brand}>
          <BrandMark />
          <Typography as="p" variant="headingSm">
            {onboardingText.appName}
          </Typography>
        </div>
        {settings && (
          <Typography as="p" hasTabularNumbers tone="secondary" variant="bodyMd">
            {`Step ${position + 1} of ${steps.length}`}
          </Typography>
        )}
      </div>
      <main aria-busy={!settings && !hasFailed} className={styles.content} ref={contentRef} tabIndex={-1}>
        {hasFailed && retry && <LoadFailure onRetry={retry} />}
        {settings && step === 'areas' && <AreasStep {...toStepProps(saveAreas)} settings={settings} />}
        {settings && step === 'day' && <DayStep {...toStepProps(saveDay)} settings={settings} />}
        {settings && step === 'focus' && <FocusStep {...toStepProps(saveFocus)} settings={settings} />}
        {settings && step === 'money' && <MoneyStep {...toStepProps(saveMoney)} settings={settings} />}
      </main>
      {unsaved && <UnsavedToast onRetry={unsaved.retry} />}
    </div>
  )
}
