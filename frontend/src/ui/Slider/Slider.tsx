import { cx } from 'class-variance-authority'

import { Typography } from '@atoms/Typography/Typography'

import type { ISliderProps } from './Slider.types'

import styles from './Slider.module.scss'

export const Slider = ({ className, id, label, ...props }: ISliderProps) => (
  <div className={cx(styles.slider, className)}>
    <Typography as="label" htmlFor={id} variant="labelMd">
      {label}
    </Typography>
    <input {...props} className={styles.range} id={id} type="range" />
  </div>
)
