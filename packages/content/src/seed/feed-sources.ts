import type { FeedSource } from '../types'

/** Threat-intel sources (the old Cyber News Room used MSRC and Cyber Security Hub). */
export const feedSources: FeedSource[] = [
  {
    key: 'msrc',
    name: 'Microsoft Security Response Center',
    url: 'https://api.msrc.microsoft.com/update-guide/rss',
    sites: ['corporate', 'csirt'],
    category: 'vulnerability',
    active: true,
  },
  {
    key: 'cisa-advisories',
    name: 'CISA Cybersecurity Advisories',
    url: 'https://www.cisa.gov/cybersecurity-advisories/all.xml',
    sites: ['corporate', 'csirt'],
    category: 'vulnerability',
    active: true,
  },
  {
    key: 'paloalto',
    name: 'Palo Alto Networks Security Advisories',
    url: 'https://security.paloaltonetworks.com/rss.xml',
    sites: ['corporate', 'csirt'],
    category: 'vulnerability',
    active: true,
  },
  {
    key: 'cshub-attacks',
    name: 'Cyber Security Hub — Attacks',
    url: 'https://www.cshub.com/rss/categories/attacks',
    sites: ['corporate', 'csirt'],
    category: 'threat',
    active: true,
  },
  {
    key: 'cshub-threat-defense',
    name: 'Cyber Security Hub — Threat Defense',
    url: 'https://www.cshub.com/rss/categories/threat-defense',
    sites: ['corporate', 'csirt'],
    category: 'threat',
    active: true,
  },
  {
    key: 'cshub-security-strategy',
    name: 'Cyber Security Hub — Security Strategy',
    url: 'https://www.cshub.com/rss/categories/security-strategy',
    sites: ['corporate'],
    category: 'strategy',
    active: true,
  },
]
