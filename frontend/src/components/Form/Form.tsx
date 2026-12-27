'use client'

import { useFormSubmit } from '@hooks/useFormSubmit/useFormSubmit'

import { Button } from '@atoms/Button/Button'
import { Icon } from '@atoms/Icon/Icon'
import { Typography } from '@atoms/Typography/Typography'

import type { IFormProps } from './Form.types'
import { actionsVariants } from './Form.variants'

import styles from './Form.module.scss'

export const Form = ({
  actionsLayout = 'stretch',
  children,
  isSubmitDisabled,
  onSubmit,
  savedText,
  secondaryAction,
  submitIcon,
  submitLabel,
  submitVariant,
}: IFormProps) => {
  const { errors, handleSubmit, isPending, isSaved } = useFormSubmit(onSubmit)

  return (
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
      <div className={actionsVariants({ layout: actionsLayout })}>
        {actionsLayout !== 'start' && secondaryAction}
        <Button
          aria-busy={isPending}
          disabled={isSubmitDisabled}
          icon={isPending ? 'loader-circle' : submitIcon}
          type="submit"
          variant={submitVariant}
        >
          {submitLabel}
        </Button>
        {actionsLayout === 'start' && secondaryAction}
        {savedText && (
          <Typography as="output" tone="secondary" variant="bodyMd">
            {isSaved && savedText}
          </Typography>
        )}
      </div>
    </form>
  )
}
