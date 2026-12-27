import { useSearchParams } from 'next/navigation'

export const useSelectedId = () => useSearchParams().get('id') ?? undefined
