export interface IOptimisticSave {
  request: () => Promise<unknown>
  show: () => void
  undo: () => void
}

export interface IUnsavedChange {
  retry: () => void
}
