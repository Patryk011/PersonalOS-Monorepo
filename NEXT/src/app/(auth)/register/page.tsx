import type { Metadata } from 'next'

import { RegisterView } from '@views/RegisterView/RegisterView'

export const metadata: Metadata = { title: 'Create an account' }

export default function RegisterPage() {
  return <RegisterView />
}
