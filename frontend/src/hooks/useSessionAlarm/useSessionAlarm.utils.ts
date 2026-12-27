import { chimeNotes, chimeVolume, noteSeconds } from './useSessionAlarm.consts'
import type { IAlarmMessage } from './useSessionAlarm.types'

export const findMessagePermission = () => ('Notification' in globalThis ? Notification.permission : undefined)

export const playChime = () => {
  const context = new AudioContext()
  const oscillators = chimeNotes.map(({ frequency, startsAfter }) => {
    const startsAt = context.currentTime + startsAfter
    const oscillator = new OscillatorNode(context, { frequency })
    const gain = new GainNode(context, { gain: chimeVolume })
    gain.gain.setValueAtTime(chimeVolume, startsAt)
    gain.gain.exponentialRampToValueAtTime(0.001, startsAt + noteSeconds)
    oscillator.connect(gain).connect(context.destination)
    oscillator.start(startsAt)
    oscillator.stop(startsAt + noteSeconds)
    return oscillator
  })
  oscillators.at(-1)?.addEventListener('ended', () => context.close())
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
