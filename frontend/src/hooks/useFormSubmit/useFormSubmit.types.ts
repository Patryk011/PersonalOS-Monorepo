export type TFormErrors = Partial<Record<string, string>>

export type TSubmitForm = (data: FormData) => Promise<TFormErrors | void>
