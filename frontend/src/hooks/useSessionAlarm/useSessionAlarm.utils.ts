import { hasGong } from '@utils/gong/gong'

import type { IAlarm } from '@providers/AlarmProvider/AlarmProvider.types'
import type { TSettings } from '@providers/SessionProvider/SessionProvider.types'

import { latestSoundSeconds } from './useSessionAlarm.consts'
import type { IAlarmMessage, INote } from './useSessionAlarm.types'

let sound: AudioContext | undefined

export const isAlarmOn = (kind: IAlarm['kind'], notifications: TSettings['notifications']) =>
  ({ BREAK: notifications.breakEnds, MEDITATION: hasGong(), WORK: notifications.focusSessionEnds })[kind]

export const findMessagePermission = () => ('Notification' in globalThis ? Notification.permission : undefined)

/** Safari on iPhone plays a sound later only if the same audio context was first started by a tap. */
export const unlockSound = () => {
  sound ??= new AudioContext()
  const context = sound
  context.resume().then(
    () => context.suspend(),
    () => undefined,
  )
}

const playNote = (context: AudioContext, { frequency, seconds, startsAfter, volume }: INote) => {
  const startsAt = context.currentTime + startsAfter
  const oscillator = new OscillatorNode(context, { frequency })
  const gain = new GainNode(context, { gain: volume })
  gain.gain.setValueAtTime(volume, startsAt)
  gain.gain.exponentialRampToValueAtTime(0.001, startsAt + seconds)
  oscillator.connect(gain).connect(context.destination)
  oscillator.start(startsAt)
  oscillator.stop(startsAt + seconds)
  return new Promise((resolve) => oscillator.addEventListener('ended', resolve))
}

export const playNotes = async (notes: IAlarmMessage['notes'], endsAt: number) => {
  sound ??= new AudioContext()
  const context = sound
  await context.resume()
  // A phone that slept or a blocked sound can get here long after the end. Browsers delay hidden tabs by up to a minute.
  if (Date.now() - endsAt < latestSoundSeconds * 1000) {
    await Promise.all(notes.map((note) => playNote(context, note)))
  }
  await context.suspend()
}

export const showBrowserMessage = ({ body, title }: IAlarmMessage) => {
  if (!document.hidden || findMessagePermission() !== 'granted') {
    return
  }
  try {
    const message = new Notification(title, { body, tag: 'session-end' })
    message.addEventListener('click', () => {
      window.focus()
      message.close()
    })
  } catch {
    // Chrome on Android allows messages only from a service worker and throws here. The sound and the toast remain.
  }
}
