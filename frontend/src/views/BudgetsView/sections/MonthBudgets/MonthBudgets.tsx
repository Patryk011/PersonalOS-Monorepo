import { useState } from 'react'

import { toMonthKey } from '@utils/toMonthKey/toMonthKey'

import { useBudgets } from '@hooks/api/categories/useBudgets/useBudgets'
import type { TBudget } from '@hooks/api/categories/useBudgets/useBudgets.types'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { Dialog } from '@molecules/Dialog/Dialog'
import { FirstStep } from '@molecules/FirstStep/FirstStep'
import { LeadBar } from '@molecules/LeadBar/LeadBar'
import { LoadFailure } from '@molecules/LoadFailure/LoadFailure'

import { DeleteDialog } from '@organisms/DeleteDialog/DeleteDialog'

import { BudgetForm } from '../BudgetForm/BudgetForm'
import { BudgetRow } from '../BudgetRow/BudgetRow'
import { monthBudgetsText } from './MonthBudgets.consts'
import type { IMonthBudgetsProps } from './MonthBudgets.types'
import { toBudgetsLead, toOverLimitNote } from './MonthBudgets.utils'

import styles from './MonthBudgets.module.scss'

export const MonthBudgets = ({ currency, today }: IMonthBudgetsProps) => {
  const { addBudget, budgets, changeBudget, deleteBudget, hasFailed, retry } = useBudgets(toMonthKey(today))
  const [openDialog, setOpenDialog] = useState<'add' | 'delete' | 'edit'>()
  const [chosen, setChosen] = useState<TBudget>()

  const closeDialog = () => setOpenDialog(undefined)

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }

  if (!budgets) {
    return (
      <div aria-busy="true" className={styles.monthBudgets}>
        <Typography as="p" tone="secondary" variant="bodyMd">
          {monthBudgetsText.loading}
        </Typography>
        <div className={styles.block} />
      </div>
    )
  }

  const month = today.toLocaleDateString('en-GB', { month: 'long' })
  const overLimitNote = toOverLimitNote(budgets)
  const isEditing = openDialog === 'edit'

  const addButton = (
    <Button icon="plus" onClick={() => setOpenDialog('add')}>
      {monthBudgetsText.add}
    </Button>
  )

  return (
    <div className={styles.monthBudgets}>
      {budgets.length > 0 ? (
        <>
          <LeadBar {...toBudgetsLead(budgets, currency)}>{addButton}</LeadBar>
          <ul className={styles.budgets}>
            {budgets.map((budget) => (
              <BudgetRow
                budget={budget}
                key={budget.categoryId}
                onEdit={() => {
                  setChosen(budget)
                  setOpenDialog('edit')
                }}
              />
            ))}
          </ul>
          {overLimitNote && (
            <Typography as="p" hasTabularNumbers tone="secondary" variant="bodyMd">
              {overLimitNote}
            </Typography>
          )}
        </>
      ) : (
        <FirstStep description={monthBudgetsText.emptyDescription} title={monthBudgetsText.empty}>
          {addButton}
        </FirstStep>
      )}
      <Dialog id="add-category" isOpen={openDialog === 'add'} onClose={closeDialog} title={monthBudgetsText.add}>
        <BudgetForm
          currency={currency}
          month={month}
          onSave={async (values) => {
            await addBudget(values)
            closeDialog()
          }}
          secondaryAction={
            <Button onClick={closeDialog} variant="secondary">
              {monthBudgetsText.cancel}
            </Button>
          }
          submitLabel={monthBudgetsText.add}
        />
      </Dialog>
      {chosen && (
        <>
          <Dialog
            id="edit-category"
            isOpen={isEditing}
            onClose={() => isEditing && closeDialog()}
            title={monthBudgetsText.editTitle}
          >
            <BudgetForm
              budget={chosen}
              currency={currency}
              month={month}
              onSave={async (values) => {
                await changeBudget({ ...values, budget: chosen })
                closeDialog()
              }}
              secondaryAction={
                <Button icon="trash-2" onClick={() => setOpenDialog('delete')} variant="destructive">
                  {monthBudgetsText.delete}
                </Button>
              }
              submitLabel={monthBudgetsText.save}
            />
          </Dialog>
          <DeleteDialog
            description={monthBudgetsText.deleteDescription}
            id="delete-category"
            isOpen={openDialog === 'delete'}
            onClose={closeDialog}
            onDelete={() => deleteBudget({ id: chosen.categoryId })}
            title={monthBudgetsText.deleteTitle}
          />
        </>
      )}
    </div>
  )
}
