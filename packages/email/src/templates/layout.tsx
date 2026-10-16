/** @jsxRuntime automatic @jsxImportSource react */
import type { ReactNode } from 'react'
import { Body, Container, Head, Hr, Html, Preview, Section, Text } from 'react-email'

/** Shared email shell: plain, high-contrast, no remote images (keeps mail light and private). */
export function EmailLayout({
  preview,
  children,
  footer,
}: {
  preview: string
  children: ReactNode
  footer: string
}) {
  return (
    <Html>
      <Head />
      <Preview>{preview}</Preview>
      <Body
        style={{
          backgroundColor: '#f3f6fa',
          fontFamily: 'Helvetica, Arial, sans-serif',
          margin: 0,
          padding: '24px 0',
        }}
      >
        <Container
          style={{
            backgroundColor: '#ffffff',
            borderRadius: 12,
            maxWidth: 560,
            padding: '28px 32px',
            border: '1px solid #e2e8f0',
          }}
        >
          <Text
            style={{ fontSize: 13, letterSpacing: 2, color: '#0e7fa0', fontWeight: 700, margin: 0 }}
          >
            DF18
          </Text>
          <Section style={{ marginTop: 16 }}>{children}</Section>
          <Hr style={{ borderColor: '#e2e8f0', margin: '24px 0 16px' }} />
          <Text style={{ fontSize: 12, color: '#64748b', margin: 0 }}>{footer}</Text>
        </Container>
      </Body>
    </Html>
  )
}

export const text = {
  fontSize: 15,
  lineHeight: '24px',
  color: '#0f172a',
  margin: '0 0 12px',
} as const
export const muted = {
  fontSize: 13,
  lineHeight: '20px',
  color: '#475569',
  margin: '0 0 4px',
} as const
