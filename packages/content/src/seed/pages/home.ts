import type { PageInput } from '../../blocks'
import { home } from '../home-copy'

export const homePage: PageInput = {
  site: 'corporate',
  slug: 'home',
  title: { id: 'Beranda', en: 'Home' },
  seo: {
    title: {
      id: 'DF18 — Cyber Security, Digital Power & Core Banking',
      en: 'DF18 — Cyber Security, Digital Power & Core Banking',
    },
    description: home.hero.description,
  },
  blocks: [
    {
      id: 'hero',
      type: 'hero',
      data: {
        eyebrow: home.hero.eyebrow,
        titleLead: home.hero.titleLead,
        titleHighlight: home.hero.titleHighlight,
        description: home.hero.description,
        actions: [
          { label: home.hero.primaryCta, href: '/solutions', variant: 'primary' },
          { label: home.hero.secondaryCta, href: '/contact', variant: 'secondary' },
        ],
      },
    },
    { id: 'pillars', type: 'pillarGrid', data: home.pillars },
    {
      id: 'why',
      type: 'featureGrid',
      data: {
        eyebrow: home.why.eyebrow,
        title: home.why.title,
        description: home.why.description,
        items: home.why.items,
        columns: 2,
        withStats: true,
      },
    },
    {
      id: 'services',
      type: 'serviceBento',
      data: {
        ...home.services,
        services: [
          { pillar: 'cyber-security', slug: 'managed-detection-response' },
          { pillar: 'cyber-security', slug: 'security-operations-center' },
          { pillar: 'cyber-security', slug: 'vulnerability-assessment' },
          { pillar: 'cyber-security', slug: 'penetration-testing' },
          { pillar: 'cyber-security', slug: 'digital-forensics-incident-response' },
        ],
      },
    },
    {
      id: 'csirt',
      type: 'csirtCallout',
      data: {
        eyebrow: home.csirt.eyebrow,
        title: home.csirt.title,
        description: home.csirt.description,
        incidentTypes: home.csirt.incidentTypes,
        actions: [
          {
            label: { id: 'Laporkan insiden', en: 'Report an incident' },
            href: '/csirt/report-incident',
            variant: 'danger',
          },
          {
            label: { id: 'Dokumen RFC 2350', en: 'RFC 2350 document' },
            href: '/csirt/rfc2350',
            variant: 'secondary',
          },
        ],
      },
    },
    { id: 'trust', type: 'trust', data: home.trust },
    {
      id: 'posture',
      type: 'posture',
      data: {
        eyebrow: home.posture.eyebrow,
        title: home.posture.title,
        description: home.posture.description,
        groups: {
          protocol: home.posture.groups.protocol!,
          vulnerability: home.posture.groups.vulnerability!,
          performance: home.posture.groups.performance!,
        },
      },
    },
    {
      id: 'threats',
      type: 'threatFeed',
      data: {
        eyebrow: home.threats.eyebrow,
        title: home.threats.title,
        description: {
          id: 'Advisori terbaru dari sumber resmi vendor dan komunitas keamanan, diperbarui otomatis.',
          en: 'The latest advisories from official vendor and security-community sources, updated automatically.',
        },
        limit: 5,
        layout: 'compact',
      },
    },
    {
      id: 'insights',
      type: 'postList',
      data: {
        eyebrow: { id: 'Insight', en: 'Insights' },
        title: { id: 'Kabar terbaru dari DF18.', en: 'Latest from DF18.' },
        limit: 3,
      },
    },
    { id: 'contact', type: 'cta', data: { ...home.contact, showContact: true } },
  ],
}
