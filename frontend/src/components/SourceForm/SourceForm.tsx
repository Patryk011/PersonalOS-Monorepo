import { toAmountText } from '@utils/toAmountText/toAmountText'

import { SelectField } from '@molecules/SelectField/SelectField'
import { TextField } from '@molecules/TextField/TextField'

import { Form } from '@components/Form/Form'

import { longestName, longestNote } from './SourceForm.consts'
import { sourceFormMessages } from './SourceForm.messages'
import type { ISourceFormProps } from './SourceForm.types'
import { readSource, validateSource } from './SourceForm.utils'

import styles from './SourceForm.module.scss'

export const SourceForm = ({
  categories,
  currency,
  hasNote,
  messages,
  onSave,
  secondaryAction,
  source,
  submitLabel,
}: ISourceFormProps) => {
  const text = { ...sourceFormMessages, ...messages }
  const usedCurrency = source?.expectedAmount.currency ?? currency

  const handleSubmit = async (data: FormData) => {
    const values = readSource(data, usedCurrency)
    const errors = validateSource(values, text)
    if (errors) {
      return errors
    }
    await onSave(values)
  }

  return (
    <Form actionsLayout="dialog" onSubmit={handleSubmit} secondaryAction={secondaryAction} submitLabel={submitLabel}>
      {(errors) => (
        <>
          <TextField
            autoComplete="off"
            defaultValue={source?.name}
            error={errors.name}
            id="source-name"
            label={text.name}
            maxLength={longestName}
            name="name"
          />
          <div className={styles.pair}>
            <TextField
              autoComplete="off"
              defaultValue={source && toAmountText(source.expectedAmount.amountMinor, usedCurrency)}
              error={errors.amount ?? errors.expectedAmountMinor}
              id="source-amount"
              inputMode="decimal"
              label={`${text.amount}, ${usedCurrency}`}
              name="amount"
            />
            <TextField
              autoComplete="off"
              defaultValue={source?.dayOfMonth}
              error={errors.dayOfMonth}
              hint={text.dayHint}
              id="source-day"
              inputMode="numeric"
              label={text.day}
              maxLength={2}
              name="dayOfMonth"
            />
          </div>
          {categories && categories.length > 0 && (
            <SelectField
              defaultValue={source?.categoryId ?? ''}
              id="source-category"
              label={text.category}
              name="category"
              options={[
                { label: text.noCategory, value: '' },
                ...categories.map(({ id, name }) => ({ label: name, value: id })),
              ]}
            />
          )}
          {hasNote && (
            <TextField
              autoComplete="off"
              defaultValue={source?.note ?? ''}
              error={errors.note}
              id="source-note"
              label={text.note}
              maxLength={longestNote}
              name="note"
            />
          )}
        </>
      )}
    </Form>
  )
}
