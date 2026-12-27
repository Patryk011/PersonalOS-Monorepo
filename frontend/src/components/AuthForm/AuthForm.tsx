import { Typography } from '@atoms/Typography/Typography'

import { Form } from '@components/Form/Form'

import type { IAuthFormProps } from './AuthForm.types'

import styles from './AuthForm.module.scss'

export const AuthForm = ({ footer, intro, title, ...formProps }: IAuthFormProps) => (
  <>
    <Typography as="h1" variant="headingXl">
      {title}
    </Typography>
    {intro && (
      <Typography aria-live="polite" as="p" className={styles.intro} tone="secondary" variant="bodyMd">
        {intro}
      </Typography>
    )}
    <Form {...formProps} />
    {footer}
  </>
)
