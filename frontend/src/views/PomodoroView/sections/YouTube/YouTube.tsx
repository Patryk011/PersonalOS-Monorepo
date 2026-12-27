import { useState } from 'react'

import { useYouTubePlayer } from '@hooks/useYouTubePlayer/useYouTubePlayer'

import { Button } from '@atoms/Button/Button'
import { TextLink } from '@atoms/TextLink/TextLink'

import { Section } from '@molecules/Section/Section'
import { TextField } from '@molecules/TextField/TextField'

import { Form } from '@organisms/Form/Form'

import { termsHref, youTubeText } from './YouTube.consts'
import { toPlayerUrl } from './YouTube.utils'

import styles from './YouTube.module.scss'

export const YouTube = () => {
  const [playerUrl, setPlayerUrl] = useState<string>()
  const frame = useYouTubePlayer(playerUrl)

  const handleSubmit = async (data: FormData) => {
    const nextUrl = toPlayerUrl(String(data.get('link')).trim(), location.origin)
    if (!nextUrl) {
      return { link: youTubeText.linkInvalid }
    }
    setPlayerUrl(nextUrl)
  }

  if (!playerUrl) {
    return (
      <Section id="youtube" title={youTubeText.title}>
        <Form actionsLayout="start" onSubmit={handleSubmit} submitLabel={youTubeText.open} submitVariant="secondary">
          {(errors) => (
            <TextField
              autoComplete="off"
              error={errors.link}
              hint={youTubeText.hint}
              id="youtube-link"
              label={youTubeText.link}
              name="link"
            />
          )}
        </Form>
      </Section>
    )
  }

  return (
    <Section
      aside={
        <Button icon="x" isSmall onClick={() => setPlayerUrl(undefined)} variant="secondary">
          {youTubeText.close}
        </Button>
      }
      id="youtube"
      title={youTubeText.title}
    >
      <iframe
        allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
        className={styles.player}
        ref={frame}
        referrerPolicy="strict-origin-when-cross-origin"
        // oxlint-disable-next-line react/iframe-missing-sandbox -- YouTube needs both, and another origin cannot lift its sandbox
        sandbox="allow-popups allow-popups-to-escape-sandbox allow-presentation allow-same-origin allow-scripts"
        src={playerUrl}
        title={youTubeText.player}
      />
      <TextLink href={termsHref} isNewTab>
        {youTubeText.terms}
      </TextLink>
    </Section>
  )
}
