/**
 * Client-safe ticketing exports: lifecycle rules, labels, limits, SLA maths, incident lists and DTO types.
 * No zod here — a zod object schema in a browser bundle trips the strict CSP (`new Function` probe).
 * Server code imports `@df18/ticketing/schemas`, `/incident-schema`, `/queries`, `/service`, `/settings`,
 * `/reports`, `/tracking`, `/grants` and `/attachments`.
 */
export * from './model'
export * from './limits'
export * from './types'
export * from './incident'
export * from './sla'
export type { CannedInput, CategoryInput, SupportSettings, ViewInput } from './schemas'
export type { IncidentReport, IncidentReportInput } from './incident-schema'
