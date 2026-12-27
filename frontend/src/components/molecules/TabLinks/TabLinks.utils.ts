export const centerTab = (tabs: HTMLElement | null, href: string) => {
  const tab = tabs?.querySelector<HTMLElement>(`[href="${href}"]`)
  if (tabs && tab) {
    tabs.scrollLeft = tab.offsetLeft - tabs.offsetLeft - (tabs.clientWidth - tab.clientWidth) / 2
  }
}
