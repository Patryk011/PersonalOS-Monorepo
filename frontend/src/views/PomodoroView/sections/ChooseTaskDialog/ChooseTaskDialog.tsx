import { noLinkId } from '@hooks/useFocusTimer/useFocusTimer.consts'

import { Button } from '@atoms/Button/Button'

import { Dialog } from '@components/Dialog/Dialog'
import { Form } from '@components/Form/Form'
import { SelectField } from '@components/SelectField/SelectField'

import { chooseTaskText } from './ChooseTaskDialog.consts'
import type { IChooseTaskDialogProps } from './ChooseTaskDialog.types'

export const ChooseTaskDialog = ({ isOpen, linkId, links, onChoose, onClose }: IChooseTaskDialogProps) => {
  const handleSubmit = async (data: FormData) => {
    onChoose(String(data.get('link')))
    onClose()
  }

  return (
    <Dialog id="choose-task" isOpen={isOpen} onClose={onClose} title={chooseTaskText.title}>
      <Form
        actionsLayout="dialog"
        onSubmit={handleSubmit}
        secondaryAction={
          <Button onClick={onClose} variant="secondary">
            {chooseTaskText.cancel}
          </Button>
        }
        submitLabel={chooseTaskText.submit}
      >
        {() => (
          <SelectField
            defaultValue={linkId}
            hint={chooseTaskText.hint}
            id="focus-link"
            label={chooseTaskText.label}
            name="link"
            options={[
              { label: chooseTaskText.noTask, value: noLinkId },
              ...links.map(({ id, startTime, title }) => ({
                label: startTime ? `${startTime} ${title}` : title,
                value: id,
              })),
            ]}
          />
        )}
      </Form>
    </Dialog>
  )
}
