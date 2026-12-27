import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { TextArea } from '@molecules/TextArea/TextArea'

import { Form } from '@components/Form/Form'

import { longestNote, savedSessionText } from './SavedSession.consts'
import type { ISavedSessionProps } from './SavedSession.types'
import { toSavedText } from './SavedSession.utils'

import styles from './SavedSession.module.scss'

export const SavedSession = ({ onSave, ...input }: ISavedSessionProps) => (
  <section aria-labelledby="saved-session-title" className={styles.savedSession}>
    <Typography as="h2" id="saved-session-title" variant="headingXl">
      {savedSessionText[input.session.timeOfDay]}
    </Typography>
    <Typography as="p" hasTabularNumbers tone="secondary" variant="bodyMd">
      {toSavedText(input)}
    </Typography>
    <Form
      actionsLayout="start"
      onSubmit={(data) => onSave(String(data.get('note')).trim())}
      secondaryAction={
        <Button onClick={() => onSave('')} variant="secondary">
          {savedSessionText.skip}
        </Button>
      }
      submitLabel={savedSessionText.save}
    >
      {(errors) => (
        <TextArea
          error={errors.note}
          id="session-note"
          label={savedSessionText.note}
          maxLength={longestNote}
          name="note"
          size="lg"
        />
      )}
    </Form>
  </section>
)
