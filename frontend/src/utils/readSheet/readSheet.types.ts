export type TSheetCell = number | string

export interface ISheetRow {
  cells: ReadonlyArray<TSheetCell | undefined>
  number: number
}
