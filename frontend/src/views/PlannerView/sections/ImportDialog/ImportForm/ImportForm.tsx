import { type ChangeEvent, type MouseEvent, useState } from 'react'

import { readSheet } from '@utils/readSheet/readSheet'
import type { ISheetRow } from '@utils/readSheet/readSheet.types'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import type { TPlanImportResult } from '@hooks/api/planItems/usePlanner/usePlanner.types'

import { Button } from '@atoms/Button/Button'
import { Checkbox } from '@atoms/Checkbox/Checkbox'
import { TextLink } from '@atoms/TextLink/TextLink'
import { Typography } from '@atoms/Typography/Typography'

import { Choices } from '@molecules/Choices/Choices'
import { TextField } from '@molecules/TextField/TextField'

import { Form } from '@organisms/Form/Form'

import type { IImportFormProps } from '../ImportDialog.types'
import {
  exampleHref,
  importErrorText,
  importFormText,
  mostItems,
  periodOptions,
  shownProblems,
} from './ImportForm.consts'
import type { TImportPeriod } from './ImportForm.types'
import { describeMore, describePlan, describeResult, formatRange, toRange, toSheetPlan } from './ImportForm.utils'

import styles from './ImportForm.module.scss'

export const ImportForm = ({ day, onClose, onImport, weekStartsOn }: IImportFormProps) => {
  const [period, setPeriod] = useState<TImportPeriod>('week')
  const [rows, setRows] = useState<Array<ISheetRow>>()
  const [isUnreadable, setIsUnreadable] = useState(false)
  const [isReplacing, setIsReplacing] = useState(false)
  const [result, setResult] = useState<TPlanImportResult>()

  const range = toRange(day, period, weekStartsOn)
  const plan = rows && toSheetPlan(rows, range)
  const fileError = (isUnreadable && importErrorText.file) || (rows && !plan && importErrorText.columns) || undefined
  const hiddenProblems = (plan?.problems.length ?? 0) - shownProblems

  const handleFileClick = (event: MouseEvent<HTMLInputElement>) => {
    event.currentTarget.value = ''
    setRows(undefined)
    setIsUnreadable(false)
  }

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }
    const nextRows = await readSheet(file).catch(() => undefined)
    setRows(nextRows)
    setIsUnreadable(!nextRows)
  }

  const handleSubmit = async () => {
    if (!plan) {
      return { file: fileError ?? importErrorText.fileMissing }
    }
    if (plan.items.length === 0) {
      return { form: importErrorText.nothing }
    }
    if (plan.items.length > mostItems) {
      return { form: importErrorText.tooLong }
    }
    setResult(
      await onImport({
        from: toIsoDay(range.from),
        items: plan.items,
        replaceExisting: isReplacing,
        to: toIsoDay(range.to),
      }),
    )
  }

  if (result) {
    return (
      <div className={styles.done}>
        <Typography as="output" className={styles.result} variant="bodyMd">
          {describeResult(result)}
        </Typography>
        <Button onClick={onClose}>{importFormText.done}</Button>
      </div>
    )
  }

  return (
    <Form
      actionsLayout="dialog"
      onSubmit={handleSubmit}
      secondaryAction={
        <Button onClick={onClose} variant="secondary">
          {importFormText.cancel}
        </Button>
      }
      submitLabel={importFormText.submit}
    >
      {(errors) => (
        <>
          <Choices
            legend={importFormText.period}
            name="period"
            onChange={setPeriod}
            options={periodOptions}
            value={period}
          />
          <Typography as="p" variant="labelMd">
            {formatRange(range)}
          </Typography>
          <div className={styles.file}>
            <TextField
              accept=".xlsx"
              className={styles.field}
              error={fileError ?? (rows ? undefined : errors.file)}
              hint={importFormText.fileHint}
              id="plan-file"
              label={importFormText.file}
              name="file"
              onChange={handleFileChange}
              onClick={handleFileClick}
              type="file"
            />
            <TextLink href={exampleHref} isDownload>
              {importFormText.example}
            </TextLink>
          </div>
          <Typography as="output" className={styles.summary} variant="bodyMd">
            {plan && describePlan(plan).map((line) => <span key={line}>{line}</span>)}
          </Typography>
          {plan && plan.problems.length > 0 && (
            <ul className={styles.summary}>
              {plan.problems.slice(0, shownProblems).map((problem) => (
                <li key={problem}>
                  <Typography tone="secondary" variant="bodySm">
                    {problem}
                  </Typography>
                </li>
              ))}
              {hiddenProblems > 0 && (
                <li>
                  <Typography tone="secondary" variant="bodySm">
                    {describeMore(hiddenProblems)}
                  </Typography>
                </li>
              )}
            </ul>
          )}
          <div className={styles.replace}>
            <Checkbox
              checked={isReplacing}
              id="replace-period"
              onChange={(event) => setIsReplacing(event.target.checked)}
            />
            <Typography as="label" htmlFor="replace-period" variant="bodyMd">
              {importFormText.replace}
            </Typography>
          </div>
        </>
      )}
    </Form>
  )
}
