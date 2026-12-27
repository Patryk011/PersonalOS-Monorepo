import type { TAppModule } from '@providers/SessionProvider/SessionProvider.types'

import type { ILinkListItem } from '@molecules/LinkList/LinkList.types'

export interface IMorePage extends ILinkListItem {
  module?: TAppModule
}
