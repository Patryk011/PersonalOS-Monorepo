'use client'

import { useModules } from '@hooks/useModules/useModules'

import { LinkList } from '@components/LinkList/LinkList'

import { morePages } from './MoreView.consts'

export const MoreView = () => {
  const { isEnabled } = useModules()

  return <LinkList items={morePages.filter(({ module }) => isEnabled(module))} />
}
