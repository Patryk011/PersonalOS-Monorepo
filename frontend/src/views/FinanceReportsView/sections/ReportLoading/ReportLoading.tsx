import { Typography } from '@atoms/Typography/Typography'

import { reportLoadingText } from './ReportLoading.consts'

import styles from './ReportLoading.module.scss'

export const ReportLoading = () => (
  <div aria-busy="true" className={styles.reportLoading}>
    <Typography as="p" tone="secondary" variant="bodyMd">
      {reportLoadingText}
    </Typography>
    <div className={styles.block} />
  </div>
)
