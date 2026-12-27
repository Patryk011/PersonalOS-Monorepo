import { useMutation, useQuery } from '@tanstack/react-query'

import { createDayTemplate, getDayTemplates } from '@api/dayTemplates/dayTemplates.api'

export const useDayTemplates = () => {
  const {
    data: templates,
    isLoadingError: hasFailed,
    refetch: retry,
  } = useQuery({ queryFn: getDayTemplates, queryKey: ['day-templates'] })
  const { mutateAsync: addTemplate } = useMutation({ mutationFn: createDayTemplate })

  return { addTemplate, hasFailed, retry, templates }
}
