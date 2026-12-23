import { useSearchParams } from 'next/navigation'

export const useResetToken = () => useSearchParams().get('token')
