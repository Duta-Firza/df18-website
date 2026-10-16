import { JetBrains_Mono, Plus_Jakarta_Sans, Space_Grotesk } from 'next/font/google'

export const display = Space_Grotesk({ subsets: ['latin'], variable: '--font-display-family', display: 'swap' })
export const sans = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-sans-family', display: 'swap' })
export const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono-family', display: 'swap' })
