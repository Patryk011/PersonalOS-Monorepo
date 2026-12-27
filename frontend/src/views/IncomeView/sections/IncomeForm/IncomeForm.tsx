import { useState } from 'react'

import { Button } from '@atoms/Button/Button'

import { Choices } from '@molecules/Choices/Choices'

import { SourceForm } from '@components/SourceForm/SourceForm'
import { TransactionForm } from '@components/TransactionForm/TransactionForm'

import { frequencies, incomeFormText } from './IncomeForm.consts'
import type { IIncomeFormProps } from './IncomeForm.types'

import styles from './IncomeForm.module.scss'

export const IncomeForm = ({ currency, onCancel, onSaveIrregular, onSaveSource, today }: IIncomeFormProps) => {
  const [frequency, setFrequency] = useState<(typeof frequencies)[number]['value']>('monthly')

  const cancelButton = (
    <Button onClick={onCancel} variant="secondary">
      {incomeFormText.cancel}
    </Button>
  )

  return (
    <div className={styles.incomeForm}>
      <Choices
        isSegmented
        legend={incomeFormText.frequency}
        name="frequency"
        onChange={setFrequency}
        options={frequencies}
        value={frequency}
      />
      {frequency === 'monthly' ? (
        <SourceForm
          currency={currency}
          hasNote
          onSave={onSaveSource}
          secondaryAction={cancelButton}
          submitLabel={incomeFormText.save}
        />
      ) : (
        <TransactionForm
          currency={currency}
          onSave={onSaveIrregular}
          secondaryAction={cancelButton}
          submitLabel={incomeFormText.save}
          today={today}
          type="INCOME"
        />
      )}
    </div>
  )
}
