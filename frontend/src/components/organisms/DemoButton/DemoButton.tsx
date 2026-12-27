'use client'

import { useRouter } from 'next/navigation'

import { useDemo } from '@hooks/useDemo/useDemo'

import { Button } from '@atoms/Button/Button'

import { demoButtonMessages } from './DemoButton.messages'
import type { IDemoButtonProps } from './DemoButton.types'

export const DemoButton = ({ messages }: IDemoButtonProps) => {
  const router = useRouter()
  const { startDemo } = useDemo()

  const { tryDemo } = { ...demoButtonMessages, ...messages }

  const handleClick = () => {
    startDemo()
    router.push('/dashboard')
  }

  return (
    <Button onClick={handleClick} variant="secondary">
      {tryDemo}
    </Button>
  )
}
