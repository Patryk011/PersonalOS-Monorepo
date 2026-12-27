interface ITabLink {
  href?: string
  label: string
}

export interface ITabLinksProps {
  currentHref: string
  label: string
  links: ReadonlyArray<ITabLink>
}
