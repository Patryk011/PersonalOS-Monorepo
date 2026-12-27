import { useEffect, useState } from 'react'

import { formatMoney } from '@utils/formatMoney/formatMoney'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'
import { toMonthName } from '@utils/toMonthName/toMonthName'

import { useTransactions } from '@hooks/useTransactions/useTransactions'
import type { TTransaction } from '@hooks/useTransactions/useTransactions.types'

import { Button } from '@ui/Button/Button'
import { Typography } from '@ui/Typography/Typography'

import { DeleteDialog } from '@components/DeleteDialog/DeleteDialog'
import { Dialog } from '@components/Dialog/Dialog'
import { FirstStep } from '@components/FirstStep/FirstStep'
import { LoadFailure } from '@components/LoadFailure/LoadFailure'
import { SearchField } from '@components/SearchField/SearchField'
import { Toast } from '@components/Toast/Toast'
import { TransactionForm } from '@components/TransactionForm/TransactionForm'
import { UnsavedToast } from '@components/UnsavedToast/UnsavedToast'

import { ExpenseForm } from '../ExpenseForm/ExpenseForm'
import { FilterForm } from '../FilterForm/FilterForm'
import { TransactionLedger } from '../TransactionLedger/TransactionLedger'
import { toastSeconds, transactionJournalText } from './TransactionJournal.consts'
import type { ITransactionJournalProps } from './TransactionJournal.types'
import { filterEntries, toCountText, toFilterChips } from './TransactionJournal.utils'

import styles from './TransactionJournal.module.scss'

export const TransactionJournal = ({ currency, filters, month, onFilter, today }: ITransactionJournalProps) => {
  const {
    addExpense,
    categories,
    changeTransaction,
    deleteTransaction,
    entries,
    hasFailed,
    retry,
    undoExpense,
    unsaved,
  } = useTransactions(month)
  const [openDialog, setOpenDialog] = useState<'add' | 'delete' | 'edit' | 'filter'>()
  const [edited, setEdited] = useState<TTransaction>()
  const [added, setAdded] = useState<TTransaction>()

  const closeDialog = () => setOpenDialog(undefined)

  useEffect(() => {
    if (!added) {
      return
    }
    const timer = setTimeout(() => setAdded(undefined), toastSeconds * 1000)
    return () => clearTimeout(timer)
  }, [added])

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }

  if (!entries || !categories) {
    return (
      <div aria-busy="true" className={styles.journal}>
        <Typography as="p" tone="secondary" variant="bodyMd">
          {transactionJournalText.loading}
        </Typography>
        <div className={styles.block} />
      </div>
    )
  }

  const chips = toFilterChips(filters, categories, today)
  const shown = filterEntries(entries, filters)
  const isEmpty = entries.length === 0 && chips.length === 0
  const isOnlyCategory = filters.categoryId && chips.length === 1
  const place = isOnlyCategory ? (chips[0]?.label ?? '') : toMonthName(month, today)
  const isEditing = openDialog === 'edit'

  const addButton = (
    <Button icon="plus" onClick={() => setOpenDialog('add')}>
      {transactionJournalText.add}
    </Button>
  )

  return (
    <div className={styles.journal}>
      {isEmpty ? (
        <FirstStep description={transactionJournalText.emptyDescription} title={transactionJournalText.empty}>
          {addButton}
          <Button onClick={() => setOpenDialog('filter')} variant="secondary">
            {transactionJournalText.otherMonth}
          </Button>
        </FirstStep>
      ) : (
        <>
          <div className={styles.bar}>
            <div className={styles.tools}>
              <SearchField
                id="transaction-search"
                label={transactionJournalText.search}
                onChange={(query) => onFilter({ ...filters, query })}
                value={filters.query ?? ''}
              />
              <Button icon="sliders-horizontal" onClick={() => setOpenDialog('filter')} variant="secondary">
                {transactionJournalText.filters}
              </Button>
            </div>
            {addButton}
          </div>
          {chips.length > 0 && (
            <div className={styles.chips}>
              {chips.map(({ label, name }) => (
                <Button
                  aria-label={`${label}, remove filter`}
                  className={styles.chip}
                  icon="x"
                  key={name}
                  onClick={() => onFilter({ ...filters, [name]: undefined })}
                >
                  {label}
                </Button>
              ))}
              <Button onClick={() => onFilter({})} variant="ghost">
                {transactionJournalText.clearFilters}
              </Button>
            </div>
          )}
          <div className={styles.results}>
            <Typography as="output" hasTabularNumbers tone="secondary" variant="bodyMd">
              {toCountText(shown, { filters, place })}
            </Typography>
            {shown.length > 0 && (
              <TransactionLedger
                entries={shown}
                onEdit={(transaction) => {
                  setEdited(transaction)
                  setOpenDialog('edit')
                }}
                today={toIsoDay(today)}
              />
            )}
          </div>
        </>
      )}
      <Dialog id="add-expense" isOpen={openDialog === 'add'} onClose={closeDialog} title={transactionJournalText.add}>
        <ExpenseForm
          categories={categories}
          currency={currency}
          onCancel={closeDialog}
          onSave={async (expense) => {
            setAdded(await addExpense(expense))
            closeDialog()
          }}
          today={toIsoDay(today)}
        />
      </Dialog>
      <Dialog id="filter" isOpen={openDialog === 'filter'} onClose={closeDialog} title={transactionJournalText.filters}>
        <FilterForm
          categories={categories}
          filters={filters}
          onCancel={closeDialog}
          onFilter={(change) => {
            closeDialog()
            onFilter({ ...filters, ...change })
          }}
          today={today}
        />
      </Dialog>
      {edited && (
        <>
          <Dialog
            id="edit-transaction"
            isOpen={isEditing}
            onClose={() => isEditing && closeDialog()}
            title={edited.type === 'INCOME' ? transactionJournalText.editIncome : transactionJournalText.editExpense}
          >
            <TransactionForm
              categories={categories}
              currency={currency}
              onSave={async (change) => {
                await changeTransaction(edited.id, change)
                closeDialog()
              }}
              secondaryAction={
                <Button icon="trash-2" onClick={() => setOpenDialog('delete')} variant="destructive">
                  {transactionJournalText.delete}
                </Button>
              }
              today={toIsoDay(today)}
              transaction={edited}
              type={edited.type}
            />
          </Dialog>
          <DeleteDialog
            description={transactionJournalText.deleteDescription}
            id="delete-transaction"
            isOpen={openDialog === 'delete'}
            onClose={closeDialog}
            onDelete={() => deleteTransaction(edited.id)}
            title={transactionJournalText.deleteTitle}
          />
        </>
      )}
      {added && (
        <Toast
          actionLabel={transactionJournalText.undo}
          icon="check"
          onAction={() => {
            setAdded(undefined)
            undoExpense(added.id)
          }}
        >
          {`${formatMoney(added.amount.amountMinor, added.amount.currency)} added to ${added.categoryName}`}
        </Toast>
      )}
      {unsaved && <UnsavedToast onRetry={unsaved.retry} />}
    </div>
  )
}
