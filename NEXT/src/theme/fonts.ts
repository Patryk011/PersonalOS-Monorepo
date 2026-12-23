import { Geist } from 'next/font/google'

const body = Geist({ display: 'swap', subsets: ['latin', 'latin-ext'], variable: '--font-body' })

export const fontVariables = body.variable
