import { type SubmitEvent, useState } from 'react'
import { flushSync } from 'react-dom'

import type { TFormErrors, TSubmitForm } from './useFormSubmit.types'
import { toFormErrors } from './useFormSubmit.utils'

export const useFormSubmit = (submit: TSubmitForm) => {
  const [errors, setErrors] = useState<TFormErrors>({})
  const [isPending, setIsPending] = useState(false)
  const [isSaved, setIsSaved] = useState(false)

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isPending) {
      return
    }
    const form = event.currentTarget
    setIsPending(true)
    setIsSaved(false)
    const nextErrors = (await submit(new FormData(form)).catch(toFormErrors)) ?? {}
    flushSync(() => {
      setErrors(nextErrors)
      setIsPending(false)
      setIsSaved(Object.keys(nextErrors).length === 0)
    })
    form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }

  return { errors, handleSubmit, isPending, isSaved }
}
