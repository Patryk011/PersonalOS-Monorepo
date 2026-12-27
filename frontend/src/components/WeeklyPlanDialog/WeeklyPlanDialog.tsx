import { Dialog } from '@components/Dialog/Dialog'

import { weeklyPlanDialogMessages } from './WeeklyPlanDialog.messages'
import type { IWeeklyPlanDialogProps } from './WeeklyPlanDialog.types'
import { WeeklyPlanForm } from './WeeklyPlanForm/WeeklyPlanForm'

export const WeeklyPlanDialog = ({ isOpen, messages, onClose, ...props }: IWeeklyPlanDialogProps) => (
  <Dialog id="weekly-plan" isOpen={isOpen} onClose={onClose} title={messages?.title ?? weeklyPlanDialogMessages.title}>
    <WeeklyPlanForm {...props} messages={messages} onClose={onClose} />
  </Dialog>
)
