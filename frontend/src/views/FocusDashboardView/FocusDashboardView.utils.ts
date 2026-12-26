import { formatDuration } from '@utils/formatDuration/formatDuration'

import type { TSettings } from '@providers/SessionProvider/SessionProvider.types'

export const toFirstSessionHint = ({
  focusBreakSeconds,
  focusWorkSeconds,
}: Pick<TSettings, 'focusBreakSeconds' | 'focusWorkSeconds'>) =>
  `Work on one thing for ${formatDuration(focusWorkSeconds)}, then take a break of ${formatDuration(focusBreakSeconds)}. You can change both lengths in Settings.`
