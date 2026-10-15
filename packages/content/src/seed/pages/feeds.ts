import type { PageInput } from '../../blocks'
import { home } from '../home-copy'

export const threatIntelPage: PageInput = {
  site: 'corporate',
  slug: 'threat-intel',
  title: { id: 'Threat Intelligence', en: 'Threat Intelligence' },
  seo: {
    description: {
      id: 'Kumpulan advisori kerentanan dan informasi ancaman siber terbaru dari sumber resmi.',
      en: 'The latest vulnerability advisories and cyber threat information from official sources.',
    },
  },
  blocks: [
    {
      id: 'hero',
      type: 'pageHero',
      data: {
        eyebrow: { id: 'Threat intelligence', en: 'Threat intelligence' },
        title: {
          id: 'Pantau ancaman sebelum menjadi insiden.',
          en: 'Track threats before they become incidents.',
        },
        description: {
          id: 'Advisori kerentanan (CVE) dan kabar ancaman siber dari sumber resmi vendor dan komunitas keamanan, dikumpulkan dan diperbarui otomatis oleh DF18.',
          en: 'Vulnerability advisories (CVEs) and cyber threat news from official vendor and security-community sources, aggregated and refreshed automatically by DF18.',
        },
      },
    },
    {
      id: 'feed',
      type: 'threatFeed',
      data: {
        title: { id: 'Advisori & kabar terbaru', en: 'Latest advisories & news' },
        limit: 40,
        layout: 'full',
      },
    },
    { id: 'contact', type: 'cta', data: { ...home.contact, showContact: true } },
  ],
}

export const csirtThreatFeedPage: PageInput = {
  site: 'csirt',
  slug: 'threat-feed',
  title: { id: 'Threat Feed', en: 'Threat Feed' },
  seo: {
    description: {
      id: 'Informasi ancaman dan kerentanan terbaru yang dipantau DF18-CSIRT.',
      en: 'The latest threat and vulnerability information monitored by DF18-CSIRT.',
    },
  },
  blocks: [
    {
      id: 'hero',
      type: 'pageHero',
      data: {
        eyebrow: { id: 'DF18-CSIRT', en: 'DF18-CSIRT' },
        title: { id: 'Threat feed', en: 'Threat feed' },
        description: {
          id: 'Peringatan kerentanan dan informasi ancaman yang dipantau tim DF18-CSIRT dari sumber resmi.',
          en: 'Vulnerability alerts and threat information monitored by the DF18-CSIRT team from official sources.',
        },
      },
    },
    {
      id: 'feed',
      type: 'threatFeed',
      data: { title: { id: 'Terbaru', en: 'Latest' }, limit: 40, layout: 'full' },
    },
  ],
}

export const newsroomPage: PageInput = {
  site: 'corporate',
  slug: 'newsroom',
  title: { id: 'Insight & Newsroom', en: 'Insights & Newsroom' },
  seo: {
    description: {
      id: 'Kabar, insight, dan advisori dari DF18.',
      en: 'News, insights, and advisories from DF18.',
    },
  },
  blocks: [
    {
      id: 'hero',
      type: 'pageHero',
      data: {
        eyebrow: { id: 'Newsroom', en: 'Newsroom' },
        title: { id: 'Insight & kabar DF18', en: 'DF18 insights & news' },
        description: {
          id: 'Pembaruan perusahaan, insight teknologi, dan advisori keamanan dari tim DF18.',
          en: 'Company updates, technology insights, and security advisories from the DF18 team.',
        },
      },
    },
    {
      id: 'posts',
      type: 'postList',
      data: { title: { id: 'Semua artikel', en: 'All articles' }, limit: 24 },
    },
  ],
}

export const contactPage: PageInput = {
  site: 'corporate',
  slug: 'contact',
  title: { id: 'Kontak', en: 'Contact' },
  seo: {
    description: {
      id: 'Hubungi DF18 untuk kebutuhan Cyber Security, Digital Power, dan Core Banking.',
      en: 'Contact DF18 about Cyber Security, Digital Power, and Core Banking.',
    },
  },
  blocks: [
    {
      id: 'hero',
      type: 'pageHero',
      data: {
        eyebrow: { id: 'Kontak', en: 'Contact' },
        title: { id: 'Mari diskusikan kebutuhan Anda.', en: "Let's talk about what you need." },
        description: {
          id: 'Ceritakan tantangan Anda — tim kami akan merespons pada jam kerja. Untuk insiden siber yang sedang berlangsung, gunakan jalur DF18-CSIRT.',
          en: 'Tell us about your challenge — our team responds during business hours. For an ongoing cyber incident, use the DF18-CSIRT channel.',
        },
      },
    },
    {
      id: 'form',
      type: 'contactForm',
      data: {
        title: { id: 'Kirim pesan', en: 'Send a message' },
        description: {
          id: 'Kolom bertanda * wajib diisi. Data Anda diproses sesuai Kebijakan Privasi kami.',
          en: 'Fields marked * are required. Your data is processed under our Privacy Policy.',
        },
      },
    },
  ],
}
