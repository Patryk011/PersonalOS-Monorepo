import { useState } from 'react'

import { useRouter } from 'next/navigation'

import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { useSavings } from '@hooks/api/savingsGoals/useSavings/useSavings'
import type { TContribution, TGoal } from '@hooks/api/savingsGoals/useSavings/useSavings.types'
import { toRemainingMinor } from '@hooks/api/savingsGoals/useSavings/useSavings.utils'
import { useSelectedId } from '@hooks/useSelectedId/useSelectedId'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { Dialog } from '@molecules/Dialog/Dialog'
import { FirstStep } from '@molecules/FirstStep/FirstStep'
import { LoadFailure } from '@molecules/LoadFailure/LoadFailure'

import { DeleteDialog } from '@organisms/DeleteDialog/DeleteDialog'

import { ContributionForm } from '../ContributionForm/ContributionForm'
import { GoalCard } from '../GoalCard/GoalCard'
import { GoalForm } from '../GoalForm/GoalForm'
import { WhatIf } from '../WhatIf/WhatIf'
import { savingsText } from './Savings.consts'
import type { ISavingsProps, TSavingsDialog } from './Savings.types'

import styles from './Savings.module.scss'

export const Savings = ({ currency, today }: ISavingsProps) => {
  const {
    addContribution,
    addGoal,
    changeContribution,
    changeGoal,
    changeMonthlyPlan,
    deleteContribution,
    deleteGoal,
    goals,
    hasFailed,
    retry,
  } = useSavings()
  const router = useRouter()
  const whatIfId = useSelectedId()
  const [openDialog, setOpenDialog] = useState<TSavingsDialog>()
  const [chosen, setChosen] = useState<TGoal>()
  const [contribution, setContribution] = useState<TContribution>()

  const closeDialog = () => setOpenDialog(undefined)

  if (hasFailed) {
    return <LoadFailure onRetry={retry} />
  }

  if (!goals) {
    return (
      <div aria-busy="true" className={styles.savings}>
        <Typography as="p" tone="secondary" variant="bodyMd">
          {savingsText.loading}
        </Typography>
        <div className={styles.block} />
      </div>
    )
  }

  const openGoals = goals.filter((goal) => toRemainingMinor(goal) > 0)
  const [firstOpenGoal] = openGoals

  if (openGoals.some(({ id }) => id === whatIfId)) {
    return (
      <WhatIf
        goals={openGoals}
        onUse={(plan) => changeMonthlyPlan(plan, { onSuccess: () => router.push('/finance/savings') })}
        startId={whatIfId}
        today={today}
      />
    )
  }

  const openForm = (dialog: TSavingsDialog, goal: TGoal, item?: TContribution) => {
    setChosen(goal)
    setContribution(item)
    setOpenDialog(dialog)
  }

  const addButton = (
    <Button icon="plus" onClick={() => setOpenDialog('addGoal')}>
      {savingsText.add}
    </Button>
  )

  return (
    <div className={styles.savings}>
      {goals.length > 0 ? (
        <>
          <div className={styles.tools}>
            <Typography as="p" tone="secondary" variant="bodyMd">
              {savingsText.note}
            </Typography>
            <div className={styles.actions}>
              {firstOpenGoal && (
                <Button href={`/finance/savings?id=${firstOpenGoal.id}`} variant="secondary">
                  {savingsText.whatIf}
                </Button>
              )}
              {addButton}
            </div>
          </div>
          <div className={styles.goals}>
            {goals.map((goal) => (
              <GoalCard
                goal={goal}
                key={goal.id}
                onAddContribution={() => openForm('addContribution', goal)}
                onChooseContribution={(item) =>
                  openForm(item.confirmed ? 'deleteContribution' : 'addContribution', goal, item)
                }
                onEdit={() => openForm('editGoal', goal)}
                today={today}
              />
            ))}
          </div>
        </>
      ) : (
        <FirstStep description={savingsText.emptyDescription} title={savingsText.empty}>
          {addButton}
        </FirstStep>
      )}
      <Dialog id="add-goal" isOpen={openDialog === 'addGoal'} onClose={closeDialog} title={savingsText.add}>
        <GoalForm
          currency={currency}
          onSave={async (values) => {
            await addGoal(values)
            closeDialog()
          }}
          secondaryAction={
            <Button onClick={closeDialog} variant="secondary">
              {savingsText.cancel}
            </Button>
          }
          submitLabel={savingsText.add}
        />
      </Dialog>
      {chosen && (
        <>
          <Dialog
            id="add-contribution"
            isOpen={openDialog === 'addContribution'}
            onClose={() => openDialog === 'addContribution' && closeDialog()}
            title={contribution ? savingsText.confirmContribution : savingsText.addContribution}
          >
            <ContributionForm
              contribution={contribution}
              goal={chosen}
              onSave={async (values) => {
                await (contribution
                  ? changeContribution({ ...values, contribution })
                  : addContribution({ ...values, id: chosen.id }))
                closeDialog()
              }}
              secondaryAction={
                contribution ? (
                  <Button icon="trash-2" onClick={() => setOpenDialog('deleteContribution')} variant="destructive">
                    {savingsText.delete}
                  </Button>
                ) : (
                  <Button onClick={closeDialog} variant="secondary">
                    {savingsText.cancel}
                  </Button>
                )
              }
              today={toIsoDay(today)}
            />
          </Dialog>
          <Dialog
            id="edit-goal"
            isOpen={openDialog === 'editGoal'}
            onClose={() => openDialog === 'editGoal' && closeDialog()}
            title={savingsText.editTitle}
          >
            <GoalForm
              currency={currency}
              goal={chosen}
              onSave={async (values) => {
                await changeGoal({ ...values, id: chosen.id })
                closeDialog()
              }}
              secondaryAction={
                <Button icon="trash-2" onClick={() => setOpenDialog('deleteGoal')} variant="destructive">
                  {savingsText.delete}
                </Button>
              }
              submitLabel={savingsText.save}
            />
          </Dialog>
          <DeleteDialog
            description={savingsText.deleteGoalDescription}
            id="delete-goal"
            isOpen={openDialog === 'deleteGoal'}
            onClose={closeDialog}
            onDelete={() => deleteGoal({ id: chosen.id })}
            title={`Delete ${chosen.name}?`}
          />
        </>
      )}
      {contribution && (
        <DeleteDialog
          description={savingsText.deleteContributionDescription}
          id="delete-contribution"
          isOpen={openDialog === 'deleteContribution'}
          onClose={closeDialog}
          onDelete={() => deleteContribution({ id: contribution.id })}
          title={savingsText.deleteContributionTitle}
        />
      )}
    </div>
  )
}
