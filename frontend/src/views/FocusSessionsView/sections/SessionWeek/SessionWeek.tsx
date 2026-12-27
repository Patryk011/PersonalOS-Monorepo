import { useState } from 'react'

import { addDays } from '@utils/addDays/addDays'
import { toIsoDay } from '@utils/toIsoDay/toIsoDay'
import { toWeekTitle } from '@utils/toWeekTitle/toWeekTitle'

import { useFocusSessions } from '@hooks/api/focusSessions/useFocusSessions/useFocusSessions'
import { useToday } from '@hooks/useToday/useToday'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { Dialog } from '@molecules/Dialog/Dialog'
import { LoadFailure } from '@molecules/LoadFailure/LoadFailure'
import { PeriodSwitch } from '@molecules/PeriodSwitch/PeriodSwitch'

import { DeleteSessionDialog } from '../DeleteSessionDialog/DeleteSessionDialog'
import { SessionForm } from '../SessionForm/SessionForm'
import { SessionList } from '../SessionList/SessionList'
import { sessionWeekText } from './SessionWeek.consts'
import type { ISessionWeekProps, TSessionEditor } from './SessionWeek.types'
import { toSessionDays, toSessionsHref, toWeekSummary } from './SessionWeek.utils'

import styles from './SessionWeek.module.scss'

export const SessionWeek = ({ from }: ISessionWeekProps) => {
  const to = addDays(from, 6)
  const { addSession, changeSession, deleteSession, focus, hasFailed, retry } = useFocusSessions(
    toIsoDay(from),
    toIsoDay(to),
  )
  const today = useToday()
  const [editor, setEditor] = useState<TSessionEditor>()

  const isEditing = editor !== undefined && editor.kind !== 'delete'

  const closeEditor = () => setEditor(undefined)

  return (
    <div className={styles.sessionWeek}>
      <PeriodSwitch
        nextHref={toSessionsHref(addDays(from, 7))}
        nextLabel={sessionWeekText.next}
        previousHref={toSessionsHref(addDays(from, -7))}
        previousLabel={sessionWeekText.previous}
        title={toWeekTitle(from, to)}
      />
      {hasFailed && <LoadFailure onRetry={retry} />}
      {!hasFailed && !focus && (
        <div aria-busy="true">
          <Typography as="p" tone="secondary" variant="bodyMd">
            {sessionWeekText.loading}
          </Typography>
          <div className={styles.block} />
        </div>
      )}
      {focus && (
        <>
          <div className={styles.summary}>
            <Typography as="p" tone="secondary" variant="bodyMd">
              {focus.sessions.length > 0
                ? `${toWeekSummary(focus.sessions)} ${sessionWeekText.editHint}`
                : sessionWeekText.empty}
            </Typography>
            <Button icon="plus" onClick={() => setEditor({ kind: 'add' })} variant="secondary">
              {sessionWeekText.add}
            </Button>
          </div>
          {toSessionDays({ ...focus, today }).map((day) => (
            <SessionList day={day} key={day.date} onEdit={(row) => setEditor({ kind: 'edit', row })} />
          ))}
          <Dialog
            id="focus-session"
            isOpen={isEditing}
            onClose={() => isEditing && closeEditor()}
            title={editor?.row ? sessionWeekText.editTitle : sessionWeekText.add}
          >
            {isEditing && (
              <SessionForm
                from={from}
                onAdd={addSession}
                onChange={changeSession}
                onClose={closeEditor}
                onDelete={(row) => setEditor({ kind: 'delete', row })}
                planItems={focus.planItems}
                row={editor.row}
                tasks={focus.tasks}
              />
            )}
          </Dialog>
          <DeleteSessionDialog
            onClose={closeEditor}
            onDelete={deleteSession}
            row={editor?.kind === 'delete' ? editor.row : undefined}
          />
        </>
      )}
    </div>
  )
}
