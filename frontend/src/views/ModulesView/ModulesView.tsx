'use client'

import { useSettings } from '@hooks/api/me/useSettings/useSettings'

import { Switch } from '@atoms/Switch/Switch'
import { Typography } from '@atoms/Typography/Typography'

import { SettingRow } from '@molecules/SettingRow/SettingRow'
import { UnsavedToast } from '@molecules/UnsavedToast/UnsavedToast'

import { moduleSettings, modulesText } from './ModulesView.consts'
import { toggleModule } from './ModulesView.utils'

export const ModulesView = () => {
  const { saveSetting, settings, unsaved } = useSettings()

  if (!settings) {
    return null
  }

  return (
    <>
      <Typography as="p" tone="secondary" variant="bodyMd">
        {modulesText.intro}
      </Typography>
      <ul>
        {moduleSettings.map(({ icon, label, module, tone }) => (
          <SettingRow controlId={module} icon={icon} key={module} label={label} tone={tone}>
            <Switch
              checked={settings.enabledModules.includes(module)}
              id={module}
              onChange={(event) =>
                saveSetting('enabledModules', toggleModule(settings.enabledModules, module, event.target.checked))
              }
            />
          </SettingRow>
        ))}
      </ul>
      {unsaved && <UnsavedToast onRetry={unsaved.retry} />}
    </>
  )
}
