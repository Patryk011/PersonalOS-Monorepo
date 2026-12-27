import { useState } from 'react'

import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { useRecurringExpenses } from '@hooks/useRecurringExpenses/useRecurringExpenses'
import type { TBill } from '@hooks/useRecurringExpenses/useRecurringExpenses.types'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { DeleteDialog } from '@components/DeleteDialog/DeleteDialog'
import { Dialog } from '@components/Dialog/Dialog'
import { FirstStep } from '@components/FirstStep/FirstStep'
import { LeadBar } from '@components/LeadBar/LeadBar'
import { LoadFailure } from '@components/LoadFailure/LoadFailure'
import { PaymentDialog } from '@components/PaymentDialog/PaymentDialog'
import { SourceForm } from '@components/SourceForm/SourceForm'

import { BillLedger } from '../BillLedger/BillLedger'
import { billsText } from './Bills.consts'
import type { IBillsProps } from './Bills.types'
import { toBillsLead } from './Bills.utils'

import styles from './Bills.module.scss'

export const Bills = ({ currency, today }: IBillsProps) => {
  const {
    addExpense,
    bills,
    categories,
    changeExpense,
    confirmPayment,
    deleteExpense,
    hasFailed,
    reopenPayment,
    retry,
    skipPayment,
  } = useRecurringExpenses(today)
  const [openDialog, setOpenDialog] = useState<'add' | 'confirm' | 'delete' | 'edit'>()
  const [chosen, setChosen] = useState<TBill>()

  const closeDialog = () => setOpenDialog(undefined)

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }

  if (!bills) {
    return (
      <div aria-busy="true" className={styles.bills}>
        <Typography as="p" tone="secondary" variant="bodyMd">
          {billsText.loading}
        </Typography>
        <div className={styles.block} />
      </div>
    )
  }

  const source = chosen?.source
  const isEditing = openDialog === 'edit'

  const addButton = (
    <Button icon="plus" onClick={() => setOpenDialog('add')}>
      {billsText.add}
    </Button>
  )

  return (
    <div className={styles.bills}>
      {bills.length > 0 ? (
        <>
          <LeadBar {...toBillsLead(bills, currency)}>{addButton}</LeadBar>
          <BillLedger
            bills={bills}
            onChoose={(bill, dialog) => {
              setChosen(bill)
              setOpenDialog(dialog)
            }}
            today={today}
          />
        </>
      ) : (
        <FirstStep description={billsText.emptyDescription} title={billsText.empty}>
          {addButton}
        </FirstStep>
      )}
      <Dialog id="add-recurring" isOpen={openDialog === 'add'} onClose={closeDialog} title={billsText.add}>
        <SourceForm
          categories={categories}
          currency={currency}
          onSave={async (values) => {
            await addExpense(values)
            closeDialog()
          }}
          secondaryAction={
            <Button onClick={closeDialog} variant="secondary">
              {billsText.cancel}
            </Button>
          }
          submitLabel={billsText.add}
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
            id="edit-recurring"
            isOpen={isEditing}
            onClose={() => isEditing && closeDialog()}
            title={billsText.editTitle}
          >
            <SourceForm
              categories={categories}
              currency={currency}
              onSave={async (values) => {
                await changeExpense(source.id, values)
                closeDialog()
              }}
              secondaryAction={
                <Button icon="trash-2" onClick={() => setOpenDialog('delete')} variant="destructive">
                  {billsText.delete}
                </Button>
              }
              source={source}
              submitLabel={billsText.save}
            />
          </Dialog>
          <DeleteDialog
            description={billsText.deleteDescription}
            id="delete-recurring"
            isOpen={openDialog === 'delete'}
            onClose={closeDialog}
            onDelete={() => deleteExpense(source.id)}
            title={billsText.deleteTitle}
          />
        </>
      )}
    </div>
  )
}
