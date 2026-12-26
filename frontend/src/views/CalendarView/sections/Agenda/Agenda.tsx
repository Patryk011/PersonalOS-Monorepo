import { toneByType } from '@utils/toneByType/toneByType'
import { toProgressText } from '@utils/toProgressText/toProgressText'

import { PlanMark } from '@ui/PlanMark/PlanMark'
import { Typography } from '@ui/Typography/Typography'

import { Section } from '@components/Section/Section'

import { agendaText } from './Agenda.consts'
import type { IAgendaProps } from './Agenda.types'
import { toAgendaTitle } from './Agenda.utils'

import styles from './Agenda.module.scss'

export const Agenda = ({ days }: IAgendaProps) => (
  <div className={styles.agenda}>
    {days.map(({ date, day, isToday, items }) => (
      <Section id={`agenda-${date}`} key={date} title={toAgendaTitle({ day, isToday })}>
        {items.length === 0 && (
          <Typography as="p" tone="secondary" variant="bodyMd">
            {agendaText.empty}
          </Typography>
        )}
        <ol>
          {items.map((item) => (
            <li className={styles.item} key={item.id}>
              <Typography as="time" hasTabularNumbers tone="secondary" variant="bodyMd">
                {item.startTime}
              </Typography>
              <PlanMark kind={item.status === 'DONE' ? 'actual' : 'planned'} tone={toneByType[item.type]} />
              <div>
                <Typography as="p" variant="labelMd">
                  {item.title}
                </Typography>
                <Typography as="p" hasTabularNumbers tone="secondary" variant="bodySm">
                  {toProgressText(item)}
                </Typography>
              </div>
            </li>
          ))}
        </ol>
      </Section>
    ))}
  </div>
)
