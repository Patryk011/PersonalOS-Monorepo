import { type SubmitEvent, useState } from 'react'
import { flushSync } from 'react-dom'

import { toFormErrors } from '@services/api/toFormErrors'
import type { TFormErrors } from '@services/api/toFormErrors.types'

export const useFormSubmit = (submit: (data: FormData) => Promise<TFormErrors | void>) => {
  const [errors, setErrors] = useState<TFormErrors>({})
  const [isPending, setIsPending] = useState(false)

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isPending) {
      return
    }
    const form = event.currentTarget
    setIsPending(true)
    const nextErrors = (await submit(new FormData(form)).catch(toFormErrors)) ?? {}
    // The invalid field must be in the DOM before it can take focus.
    flushSync(() => {
      setErrors(nextErrors)
      setIsPending(false)
    })
    form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }

  return { errors, handleSubmit, isPending }
}
