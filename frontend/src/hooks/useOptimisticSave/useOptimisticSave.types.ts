export interface IOptimisticSave {
  onSaved?: () => void
  request: () => Promise<unknown>
  show?: () => void
  undo?: () => void
}

export interface IUnsavedChange {
  retry: () => void
}
