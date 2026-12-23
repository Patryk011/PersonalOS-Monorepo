'use client'

import { useFormSubmit } from '@hooks/useFormSubmit/useFormSubmit'

import { Button } from '@ui/Button/Button'
import { Icon } from '@ui/Icon/Icon'
import { Typography } from '@ui/Typography/Typography'

import type { IAuthFormProps } from './AuthForm.types'

import styles from './AuthForm.module.scss'

export const AuthForm = ({ children, footer, intro, onSubmit, submitLabel, submitVariant, title }: IAuthFormProps) => {
  const { errors, handleSubmit, isPending } = useFormSubmit(onSubmit)

  return (
    <>
      <Typography as="h1" variant="headingXl">
        {title}
      </Typography>
      {intro && (
        <Typography aria-live="polite" as="p" className={styles.intro} tone="secondary" variant="bodyMd">
          {intro}
        </Typography>
      )}
      {/* Before hydration the browser submits by itself: POST keeps the password out of the address. */}
      <form className={styles.form} method="post" noValidate onSubmit={handleSubmit}>
        {children(errors)}
        <div role="alert">
          {errors.form && (
            <Typography as="p" className={styles.error} variant="bodySm">
              <Icon name="circle-alert" size="sm" />
              {errors.form}
            </Typography>
          )}
        </div>
        <Button
          aria-busy={isPending}
          icon={isPending ? 'loader-circle' : undefined}
          type="submit"
          variant={submitVariant}
        >
          {submitLabel}
        </Button>
      </form>
      {footer}
    </>
  )
}
