import type { DetailedHTMLProps, HTMLAttributes } from 'react'

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'altcha-widget': DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
        challenge?: string
        name?: string
        language?: string
        auto?: 'off' | 'onfocus' | 'onload' | 'onsubmit'
        workers?: string
        type?: 'native' | 'checkbox' | 'switch'
      }
    }
  }
}
