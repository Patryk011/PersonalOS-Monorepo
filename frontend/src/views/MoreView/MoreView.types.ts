import type { TAppModule } from '@providers/SessionProvider/SessionProvider.types'

import type { ILinkListItem } from '@components/LinkList/LinkList.types'

export interface IMorePage extends ILinkListItem {
  module?: TAppModule
}
