import { useState } from 'react'

import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { useIncome } from '@hooks/api/incomeSources/useIncome/useIncome'
import type { TIncomeRow } from '@hooks/api/incomeSources/useIncome/useIncome.types'
import type { TTransaction } from '@hooks/api/transactions/useTransactions/useTransactions.types'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { Dialog } from '@molecules/Dialog/Dialog'
import { FirstStep } from '@molecules/FirstStep/FirstStep'
import { LeadBar } from '@molecules/LeadBar/LeadBar'
import { LoadFailure } from '@molecules/LoadFailure/LoadFailure'
import { Section } from '@molecules/Section/Section'

import { DeleteDialog } from '@organisms/DeleteDialog/DeleteDialog'
import { PaymentDialog } from '@organisms/PaymentDialog/PaymentDialog'
import { SourceForm } from '@organisms/SourceForm/SourceForm'
import { TransactionForm } from '@organisms/TransactionForm/TransactionForm'

import { IncomeForm } from '../IncomeForm/IncomeForm'
import { IrregularIncome } from '../IrregularIncome/IrregularIncome'
import { SourceLedger } from '../SourceLedger/SourceLedger'
import { monthIncomeText } from './MonthIncome.consts'
import type { IMonthIncomeProps, TIncomeDialog } from './MonthIncome.types'
import { toIncomeLead } from './MonthIncome.utils'

import styles from './MonthIncome.module.scss'

export const MonthIncome = ({ currency, today }: IMonthIncomeProps) => {
  const {
    addIrregular,
    addSource,
    changeIrregular,
    changeSource,
    confirmPayment,
    deleteIrregular,
    deleteSource,
    hasFailed,
    irregular,
    received,
    reopenPayment,
    retry,
    rows,
    skipPayment,
  } = useIncome(today)
  const [openDialog, setOpenDialog] = useState<TIncomeDialog>()
  const [chosen, setChosen] = useState<TIncomeRow>()
  const [edited, setEdited] = useState<TTransaction>()

  const closeDialog = () => setOpenDialog(undefined)

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }

  if (!rows || !received || !irregular) {
    return (
      <div aria-busy="true" className={styles.monthIncome}>
        <Typography as="p" tone="secondary" variant="bodyMd">
          {monthIncomeText.loading}
        </Typography>
        <div className={styles.block} />
      </div>
    )
  }

  const month = today.toLocaleDateString('en-GB', { month: 'long' })
  const source = chosen?.source
  const isEmpty = rows.length === 0 && irregular.length === 0

  const addButton = (
    <Button icon="plus" onClick={() => setOpenDialog('add')}>
      {monthIncomeText.add}
    </Button>
  )

  return (
    <div className={styles.monthIncome}>
      {isEmpty ? (
        <FirstStep description={monthIncomeText.emptyDescription} title={monthIncomeText.empty}>
          {addButton}
        </FirstStep>
      ) : (
        <>
          <LeadBar {...toIncomeLead({ received, rows }, { currency, month })}>{addButton}</LeadBar>
          <Section id="regular-income" title={monthIncomeText.regular}>
            {rows.length > 0 ? (
              <SourceLedger
                onChoose={(row, dialog) => {
                  setChosen(row)
                  setOpenDialog(dialog)
                }}
                rows={rows}
              />
            ) : (
              <Typography as="p" tone="secondary" variant="bodyMd">
                {monthIncomeText.regularEmpty}
              </Typography>
            )}
          </Section>
          <Section id="irregular-income" title={monthIncomeText.irregular}>
            <IrregularIncome
              month={month}
              onEdit={(transaction) => {
                setEdited(transaction)
                setOpenDialog('editIrregular')
              }}
              transactions={irregular}
            />
          </Section>
        </>
      )}
      <Dialog id="add-income" isOpen={openDialog === 'add'} onClose={closeDialog} title={monthIncomeText.add}>
        <IncomeForm
          currency={currency}
          onCancel={closeDialog}
          onSaveIrregular={async (values) => {
            await addIrregular(values)
            closeDialog()
          }}
          onSaveSource={async (values) => {
            await addSource(values)
            closeDialog()
          }}
          today={toIsoDay(today)}
        />
      </Dialog>
      {chosen && (
        <PaymentDialog
          isOpen={openDialog === 'confirm'}
          onClose={closeDialog}
          onConfirm={confirmPayment}
          onReopen={reopenPayment}
          onSkip={skipPayment}
          payment={chosen.payment}
          today={toIsoDay(today)}
        />
      )}
      {source && (
        <>
          <Dialog
            id="edit-source"
            isOpen={openDialog === 'editSource'}
            onClose={() => openDialog === 'editSource' && closeDialog()}
            title={monthIncomeText.editSourceTitle}
          >
            <SourceForm
              currency={currency}
              hasNote
              onSave={async (values) => {
                await changeSource({ ...values, id: source.id })
                closeDialog()
              }}
              secondaryAction={
                <Button icon="trash-2" onClick={() => setOpenDialog('deleteSource')} variant="destructive">
                  {monthIncomeText.delete}
                </Button>
              }
              source={source}
              submitLabel={monthIncomeText.save}
            />
          </Dialog>
          <DeleteDialog
            description={monthIncomeText.deleteSourceDescription}
            id="delete-source"
            isOpen={openDialog === 'deleteSource'}
            onClose={closeDialog}
            onDelete={() => deleteSource({ id: source.id })}
            title={monthIncomeText.deleteSourceTitle}
          />
        </>
      )}
      {edited && (
        <>
          <Dialog
            id="edit-irregular"
            isOpen={openDialog === 'editIrregular'}
            onClose={() => openDialog === 'editIrregular' && closeDialog()}
            title={monthIncomeText.editIrregularTitle}
          >
            <TransactionForm
              currency={currency}
              onSave={async (change) => {
                await changeIrregular({ ...change, id: edited.id })
                closeDialog()
              }}
              secondaryAction={
                <Button icon="trash-2" onClick={() => setOpenDialog('deleteIrregular')} variant="destructive">
                  {monthIncomeText.delete}
                </Button>
              }
              today={toIsoDay(today)}
              transaction={edited}
              type="INCOME"
            />
          </Dialog>
          <DeleteDialog
            description={monthIncomeText.deleteIrregularDescription}
            id="delete-irregular"
            isOpen={openDialog === 'deleteIrregular'}
            onClose={closeDialog}
            onDelete={() => deleteIrregular({ id: edited.id })}
            title={monthIncomeText.deleteIrregularTitle}
          />
        </>
      )}
    </div>
  )
}
