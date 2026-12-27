import type { paths } from '@api/schema'

export type TGetPlannedPaymentsParams = NonNullable<
  paths['/api/v1/finance/planned-payments']['get']['parameters']['query']
>

export type TGetPlannedPaymentsResponse =
  paths['/api/v1/finance/planned-payments']['get']['responses']['200']['content']['application/json']

export type TConfirmPlannedPaymentParams =
  paths['/api/v1/finance/planned-payments/{id}/confirm']['post']['parameters']['path'] &
    NonNullable<
      paths['/api/v1/finance/planned-payments/{id}/confirm']['post']['requestBody']
    >['content']['application/json']

export type TConfirmPlannedPaymentResponse =
  paths['/api/v1/finance/planned-payments/{id}/confirm']['post']['responses']['200']['content']['application/json']

export type TSkipPlannedPaymentParams =
  paths['/api/v1/finance/planned-payments/{id}/skip']['post']['parameters']['path']

export type TSkipPlannedPaymentResponse =
  paths['/api/v1/finance/planned-payments/{id}/skip']['post']['responses']['200']['content']['application/json']

export type TReopenPlannedPaymentParams =
  paths['/api/v1/finance/planned-payments/{id}/reopen']['post']['parameters']['path']

export type TReopenPlannedPaymentResponse =
  paths['/api/v1/finance/planned-payments/{id}/reopen']['post']['responses']['200']['content']['application/json']
