import styles from './BrandMark.module.scss'

export const BrandMark = () => (
  <span aria-hidden="true" className={styles.brandMark}>
    <span className={styles.focus} />
    <span className={styles.meditation} />
    <span className={styles.fitness} />
    <span className={styles.finance} />
  </span>
)
