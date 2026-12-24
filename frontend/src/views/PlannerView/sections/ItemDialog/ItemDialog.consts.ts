import type { TItemEditor } from '../../PlannerView.types'

export const titleByEditor: Record<TItemEditor['kind'], string> = {
  add: 'Add item',
  duration: 'Change duration',
  edit: 'Edit item',
  move: 'Move item',
}

export const submitByEditor: Record<TItemEditor['kind'], string> = {
  add: 'Add item',
  duration: 'Save',
  edit: 'Save',
  move: 'Move',
}

export const defaultItemSeconds = 1800
