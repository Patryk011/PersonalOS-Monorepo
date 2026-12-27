/** Off while new accounts are closed; the backend refuses them too. */
export const hasRegistration = process.env.NEXT_PUBLIC_HAS_REGISTRATION !== 'false'
