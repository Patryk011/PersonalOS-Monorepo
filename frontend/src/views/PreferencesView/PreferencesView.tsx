'use client'

import { breakMinutes, focusMinutes } from '@utils/focusMinutes/focusMinutes'
import { toDurationOptions } from '@utils/toDurationOptions/toDurationOptions'

import { useSettings } from '@hooks/api/me/useSettings/useSettings'

import { Select } from '@atoms/Select/Select'

import { SettingRow } from '@molecules/SettingRow/SettingRow'
import { UnsavedToast } from '@molecules/UnsavedToast/UnsavedToast'

import { meditationMinutes, preferencesText, weekStartOptions } from './PreferencesView.consts'
import { toTimezoneOptions } from './PreferencesView.utils'

import styles from './PreferencesView.module.scss'

export const PreferencesView = () => {
  const { saveSetting, settings, unsaved } = useSettings()

  if (!settings) {
    return null
  }

  return (
    <>
      <ul>
        <SettingRow controlId="timezone" label={preferencesText.timezone}>
          <Select
            className={styles.select}
            id="timezone"
            onChange={(event) => saveSetting('timezone', event.target.value)}
            options={toTimezoneOptions(settings.timezone)}
            value={settings.timezone}
          />
        </SettingRow>
        <SettingRow controlId="focus" label={preferencesText.focusWorkSeconds}>
          <Select
            className={styles.select}
            id="focus"
            onChange={(event) => saveSetting('focusWorkSeconds', Number(event.target.value))}
            options={toDurationOptions(focusMinutes, settings.focusWorkSeconds)}
            value={settings.focusWorkSeconds}
          />
        </SettingRow>
        <SettingRow controlId="break" label={preferencesText.focusBreakSeconds}>
          <Select
            className={styles.select}
            id="break"
            onChange={(event) => saveSetting('focusBreakSeconds', Number(event.target.value))}
            options={toDurationOptions(breakMinutes, settings.focusBreakSeconds)}
            value={settings.focusBreakSeconds}
          />
        </SettingRow>
        <SettingRow
          controlId="meditation"
          description={preferencesText.meditationDescription}
          label={preferencesText.meditationDurationSeconds}
        >
          <Select
            className={styles.select}
            id="meditation"
            onChange={(event) => saveSetting('meditationDurationSeconds', Number(event.target.value))}
            options={toDurationOptions(meditationMinutes, settings.meditationDurationSeconds)}
            value={settings.meditationDurationSeconds}
          />
        </SettingRow>
        <SettingRow controlId="week-start" label={preferencesText.weekStartsOn}>
          <Select
            className={styles.select}
            id="week-start"
            onChange={(event) => saveSetting('weekStartsOn', event.target.value === 'SUNDAY' ? 'SUNDAY' : 'MONDAY')}
            options={weekStartOptions}
            value={settings.weekStartsOn}
          />
        </SettingRow>
      </ul>
      {unsaved && <UnsavedToast onRetry={unsaved.retry} />}
    </>
  )
}
