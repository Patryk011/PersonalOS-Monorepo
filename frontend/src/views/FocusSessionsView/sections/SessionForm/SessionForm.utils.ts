import { addDays } from '@utils/addDays/addDays'
import { formatDay } from '@utils/formatDay/formatDay'
import { formatDuration } from '@utils/formatDuration/formatDuration'
import { toHour } from '@utils/toHour/toHour'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import type {
  IFocusSessions,
  TFocusSession,
  TFocusSessionChange,
  TNewFocusSession,
} from '@hooks/api/focusSessions/useFocusSessions/useFocusSessions.types'
import type { TFormErrors } from '@hooks/useFormSubmit/useFormSubmit.types'

import type { ISessionRow } from '../SessionWeek/SessionWeek.types'
import { linkableTypes, noLinkId, sessionErrorText } from './SessionForm.consts'
import type { IFirstDraftInput, ISessionDraft, ISessionLink } from './SessionForm.types'

export const toSessionLinks = (
  { planItems, tasks }: Pick<IFocusSessions, 'planItems' | 'tasks'>,
  row?: ISessionRow,
): ReadonlyArray<ISessionLink> => {
  const links: ReadonlyArray<ISessionLink> = [
    ...planItems
      .filter(({ date, type }) => date === row?.session.sessionDate && linkableTypes.includes(type))
      .map(({ id, startTime, taskId, title }) => ({
        id,
        planItemId: id,
        taskId: taskId ?? undefined,
        title: `${startTime} ${title}`,
      })),
    ...tasks.map(({ id, title }) => ({ id, taskId: id, title })),
  ]
  const { planItemId, taskId } = row?.session ?? {}
  const linkedId = planItemId ?? taskId
  return !linkedId || links.some(({ id }) => id === linkedId)
    ? links
    : [
        { id: linkedId, planItemId: planItemId ?? undefined, taskId: taskId ?? undefined, title: row?.title ?? '' },
        ...links,
      ]
}

export const toFirstDraft = ({ from, row, timeZone, today, workSeconds }: IFirstDraftInput): ISessionDraft => {
  if (row) {
    const { actualSeconds, note, planItemId, sessionDate, startedAt, taskId } = row.session
    return {
      date: sessionDate,
      linkId: planItemId ?? taskId ?? noLinkId,
      minutes: Math.max(Math.floor(actualSeconds / 60), 1),
      note: note ?? '',
      startTime: toHour(Date.parse(startedAt), timeZone),
    }
  }
  const isThisWeek = today && today >= from && today <= addDays(from, 6)
  return {
    date: toIsoDay(isThisWeek ? today : from),
    linkId: noLinkId,
    minutes: Math.floor(workSeconds / 60),
    note: '',
    startTime: '',
  }
}

export const toNewSession = (
  { date, linkId, minutes, note, startTime }: ISessionDraft,
  links: ReadonlyArray<ISessionLink>,
): TNewFocusSession => ({
  actualSeconds: minutes * 60,
  date,
  note: note.trim() || undefined,
  plannedSeconds: minutes * 60,
  startTime,
  taskId: links.find(({ id }) => id === linkId)?.taskId,
})

export const toSessionChange = (
  draft: ISessionDraft,
  first: ISessionDraft,
  links: ReadonlyArray<ISessionLink>,
): TFocusSessionChange => {
  const { planItemId, taskId } = links.find(({ id }) => id === draft.linkId) ?? {}
  return {
    ...(draft.linkId !== first.linkId && { clearPlanItem: !planItemId, clearTask: !taskId, planItemId, taskId }),
    ...(draft.minutes !== first.minutes && { actualSeconds: draft.minutes * 60 }),
    ...(draft.note !== first.note && { note: draft.note.trim() }),
    ...(draft.startTime !== first.startTime && { startTime: draft.startTime }),
  }
}

export const validateSession = (
  { date, minutes, startTime }: Pick<ISessionDraft, 'date' | 'minutes' | 'startTime'>,
  now: string,
) => {
  const endsAt = Date.parse(`${date}T${startTime}`) + minutes * 60_000
  const errors: TFormErrors = {
    ...(endsAt > Date.parse(now) && { startTime: sessionErrorText.future }),
    ...(!date && { date: sessionErrorText.date }),
    ...(!startTime && { startTime: sessionErrorText.startTime }),
  }
  return Object.keys(errors).length > 0 ? errors : undefined
}

export const toSessionNote = ({ actualSeconds, sessionDate, status }: TFocusSession) => {
  const result = status === 'ENDED_EARLY' ? 'Ended early after' : 'Completed in'
  return `${formatDay(new Date(`${sessionDate}T00:00`))}. ${result} ${formatDuration(actualSeconds)}.`
}
