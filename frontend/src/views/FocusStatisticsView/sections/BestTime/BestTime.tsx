import { Typography } from '@atoms/Typography/Typography'

import { Section } from '@components/Section/Section'

import { bestTimeText } from './BestTime.consts'
import type { TBestTimeProps } from './BestTime.types'
import { toBars, toBestTimeText } from './BestTime.utils'

import styles from './BestTime.module.scss'

export const BestTime = ({ hours }: TBestTimeProps) => {
  const { bars, labels } = toBars(hours)

  return (
    <Section id="best-time" title={bestTimeText.title}>
      <Typography as="p" hasTabularNumbers tone="secondary" variant="bodyMd">
        {toBestTimeText(hours)}
      </Typography>
      <ol className={styles.bars}>
        {bars.map(({ duration, heightPercent, hour, time }) => (
          <li className={styles.bar} key={hour} style={{ height: `${heightPercent}%` }}>
            <span className={styles.value}>{`${time}, ${duration}`}</span>
          </li>
        ))}
      </ol>
      <div aria-hidden="true" className={styles.times}>
        {labels.map((time) => (
          <Typography hasTabularNumbers key={time} tone="secondary" variant="labelSm">
            {time}
          </Typography>
        ))}
      </div>
    </Section>
  )
}
