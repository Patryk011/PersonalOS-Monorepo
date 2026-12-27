import type { IMoneyValues } from '@hooks/useOnboarding/useOnboarding.types'

import { SelectField } from '@molecules/SelectField/SelectField'
import { TextField } from '@molecules/TextField/TextField'

import type { IStepProps } from '../../OnboardingView.types'
import { StepForm } from '../StepForm/StepForm'
import { moneyStepText, usualPayday, usualRentDay } from './MoneyStep.consts'
import { monthDayOptions, readRegularMoney, validateRegularMoney } from './MoneyStep.utils'

import styles from './MoneyStep.module.scss'

export const MoneyStep = ({ onSave, onSkip, settings, submitLabel }: IStepProps<IMoneyValues>) => {
  const { currency } = settings

  const handleSubmit = async (data: FormData) => {
    const money = readRegularMoney(data, currency)
    const errors = validateRegularMoney(money)
    if (errors) {
      return errors
    }
    await onSave(money)
  }

  return (
    <StepForm
      intro={moneyStepText.intro}
      onSkip={onSkip}
      onSubmit={handleSubmit}
      submitLabel={submitLabel}
      title={moneyStepText.title}
    >
      {(errors) => (
        <>
          <div className={styles.pair}>
            <TextField
              autoComplete="off"
              error={errors.income}
              id="income"
              inputMode="decimal"
              label={`${moneyStepText.income}, ${currency}`}
              name="income"
            />
            <SelectField
              defaultValue={usualPayday}
              id="payday"
              label={moneyStepText.payday}
              name="incomeDay"
              options={monthDayOptions}
            />
          </div>
          <div className={styles.pair}>
            <TextField
              autoComplete="off"
              error={errors.rent}
              id="rent"
              inputMode="decimal"
              label={`${moneyStepText.rent}, ${currency}`}
              name="rent"
            />
            <SelectField
              defaultValue={usualRentDay}
              id="rent-day"
              label={moneyStepText.rentDay}
              name="rentDay"
              options={monthDayOptions}
            />
          </div>
        </>
      )}
    </StepForm>
  )
}
