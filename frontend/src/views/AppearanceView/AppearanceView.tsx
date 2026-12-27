'use client'

import { useSettings } from '@hooks/api/me/useSettings/useSettings'

import { Typography } from '@atoms/Typography/Typography'

import { UnsavedToast } from '@molecules/UnsavedToast/UnsavedToast'

import { appearanceText, themeOptions } from './AppearanceView.consts'

import styles from './AppearanceView.module.scss'

export const AppearanceView = () => {
  const { saveSetting, settings, unsaved } = useSettings()

  return (
    <>
      <fieldset aria-label={appearanceText.legend} className={styles.themes}>
        {themeOptions.map(({ label, previews, value }) => (
          <label className={styles.theme} key={value}>
            <span aria-hidden className={styles.previews}>
              {previews.map((preview) => (
                <span className={styles.preview} data-theme={preview} key={preview}>
                  <span className={styles.title} />
                  <span className={styles.bar} />
                  <span className={styles.line} />
                </span>
              ))}
            </span>
            <span className={styles.choice}>
              <input
                checked={settings?.theme === value}
                className={styles.radio}
                name="theme"
                onChange={() => saveSetting('theme', value)}
                type="radio"
                value={value}
              />
              <Typography variant="labelMd">{label}</Typography>
            </span>
          </label>
        ))}
      </fieldset>
      {unsaved && <UnsavedToast onRetry={unsaved.retry} />}
    </>
  )
}
