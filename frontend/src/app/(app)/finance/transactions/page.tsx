import { TransactionsView } from '@views/TransactionsView/TransactionsView'

import { transactionsMetadata } from '../../../layout.consts'

export const metadata = transactionsMetadata

export default function TransactionsPage() {
  return <TransactionsView />
}
