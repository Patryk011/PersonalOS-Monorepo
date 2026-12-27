import { useState } from 'react'

import { hasGong, saveGong } from '@utils/gong/gong'

import { Switch } from '@atoms/Switch/Switch'

import { SettingRow } from '@molecules/SettingRow/SettingRow'

import { gongSettingText } from './GongSetting.consts'

export const GongSetting = () => {
  const [isOn, setIsOn] = useState(hasGong)

  const handleChange = (nextIsOn: boolean) => {
    saveGong(nextIsOn)
    setIsOn(nextIsOn)
  }

  return (
    <SettingRow controlId="meditationEnds" description={gongSettingText.description} label={gongSettingText.label}>
      <Switch checked={isOn} id="meditationEnds" onChange={(event) => handleChange(event.target.checked)} />
    </SettingRow>
  )
}
