'use client'

import { usePathname } from 'next/navigation'

import { TabLinks } from '@molecules/TabLinks/TabLinks'

import { findActiveNav } from '@organisms/Sidebar/Sidebar.utils'

import { moduleTabsMessages } from './ModuleTabs.messages'
import type { IModuleTabsMessages } from './ModuleTabs.types'
import { findTabs } from './ModuleTabs.utils'

import styles from './ModuleTabs.module.scss'

export const ModuleTabs = ({ messages }: IModuleTabsMessages) => {
  const pathname = usePathname()

  const { modulePages } = { ...moduleTabsMessages, ...messages }
  const tabs = findTabs(pathname)

  if (tabs.length === 0) {
    return null
  }

  return (
    <div className={styles.moduleTabs}>
      <TabLinks currentHref={findActiveNav(pathname).activeItem?.href ?? pathname} label={modulePages} links={tabs} />
    </div>
  )
}
