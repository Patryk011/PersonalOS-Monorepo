import type { TAppModule } from '@providers/SessionProvider/SessionProvider.types'

import { Checkbox } from '@atoms/Checkbox/Checkbox'

import { SettingRow } from '@components/SettingRow/SettingRow'

import type { IStepProps } from '../../OnboardingView.types'
import { StepForm } from '../StepForm/StepForm'
import { areas, areasStepText } from './AreasStep.consts'

export const AreasStep = ({ onSave, onSkip, settings, submitLabel }: IStepProps<Array<TAppModule>>) => {
  const handleSubmit = async (data: FormData) => {
    await onSave(areas.map(({ module }) => module).filter((module) => data.has(module)))
  }

  return (
    <StepForm
      intro={areasStepText.intro}
      onSkip={onSkip}
      onSubmit={handleSubmit}
      submitLabel={submitLabel}
      title={areasStepText.title}
    >
      {() => (
        <ul>
          {areas.map(({ description, icon, label, module, tone }) => (
            <SettingRow controlId={module} description={description} icon={icon} key={module} label={label} tone={tone}>
              <Checkbox defaultChecked={settings.enabledModules.includes(module)} id={module} name={module} />
            </SettingRow>
          ))}
        </ul>
      )}
    </StepForm>
  )
}
