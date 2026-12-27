'use client'

import { useState } from 'react'

import { useRouter } from 'next/navigation'

import { formatMoney } from '@utils/formatMoney/formatMoney'

import { useSettings } from '@hooks/api/me/useSettings/useSettings'
import { useModules } from '@hooks/useModules/useModules'
import { useQuickAdd } from '@hooks/useQuickAdd/useQuickAdd'
import { useTemporary } from '@hooks/useTemporary/useTemporary'
import { useToday } from '@hooks/useToday/useToday'

import { ActionMenu } from '@molecules/ActionMenu/ActionMenu'
import { Dialog } from '@molecules/Dialog/Dialog'
import { Toast } from '@molecules/Toast/Toast'
import { UnsavedToast } from '@molecules/UnsavedToast/UnsavedToast'

import { AddTaskDialog } from '@organisms/AddTaskDialog/AddTaskDialog'

import { noticeSeconds, quickAddId } from './QuickAdd.consts'
import { quickAddMessages } from './QuickAdd.messages'
import type { IQuickAddProps, IQuickNotice } from './QuickAdd.types'
import { toQuickActions } from './QuickAdd.utils'
import { QuickExpense } from './QuickExpense/QuickExpense'

export const QuickAdd = ({ messages }: IQuickAddProps) => {
  const { isEnabled } = useModules()
  const { activeSession, addTask, refreshSession, undoExpense, unsaved } = useQuickAdd()
  const router = useRouter()
  const { settings } = useSettings()
  const today = useToday()
  const [notice, setNotice] = useTemporary<IQuickNotice>(noticeSeconds)
  const [openDialog, setOpenDialog] = useState<string>()

  const { addExpense, openPlanner, title, undo } = { ...quickAddMessages, ...messages }

  const closeDialog = () => setOpenDialog(undefined)

  const handleNotice = () => {
    setNotice(undefined)
    if (notice?.expenseId) {
      undoExpense(notice.expenseId)
      return
    }
    router.push('/planner')
  }

  return (
    <>
      <ActionMenu
        actions={toQuickActions(activeSession, isEnabled)}
        id={quickAddId}
        onOpen={refreshSession}
        onSelect={({ id }) => setOpenDialog(id)}
        title={title}
      />
      <AddTaskDialog
        id="quick-task"
        isOpen={openDialog === 'task'}
        onAdd={async (task) => {
          await addTask(task)
          setNotice({ text: `“${task.title}” added to your tasks` })
        }}
        onClose={closeDialog}
      />
      {settings && today && (
        <Dialog id="quick-expense" isOpen={openDialog === 'expense'} onClose={closeDialog} title={addExpense}>
          <QuickExpense
            currency={settings.currency}
            onCancel={closeDialog}
            onSaved={({ amount, categoryName, id }) => {
              setNotice({
                expenseId: id,
                text: `${formatMoney(amount.amountMinor, amount.currency)} added to ${categoryName}`,
              })
              closeDialog()
            }}
            today={today}
          />
        </Dialog>
      )}
      {notice && (
        <Toast actionLabel={notice.expenseId ? undo : openPlanner} icon="check" onAction={handleNotice}>
          {notice.text}
        </Toast>
      )}
      {unsaved && <UnsavedToast onRetry={unsaved.retry} />}
    </>
  )
}
