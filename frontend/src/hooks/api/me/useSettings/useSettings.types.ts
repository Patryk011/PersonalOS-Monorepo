import type { TSettings } from '@providers/SessionProvider/SessionProvider.types'

export type TSaveSetting = <TName extends keyof TSettings>(name: TName, value: TSettings[TName]) => Promise<void>
