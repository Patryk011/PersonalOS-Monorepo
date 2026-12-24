import { nameMissingText } from './validateName.consts'

export const validateName = (name: string) => (name ? undefined : nameMissingText)
