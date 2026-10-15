import type { IconName, Localized } from '../types'

type Heading = { eyebrow: Localized; title: Localized; description: Localized }

export const home = {
  hero: {
    eyebrow: { id: 'Protect. Monitor. Evolve.', en: 'Protect. Monitor. Evolve.' },
    titleLead: { id: 'Fondasi digital yang', en: 'Digital foundations that are' },
    titleHighlight: { id: 'aman, bertenaga, dan andal.', en: 'secure, powered, and resilient.' },
    description: {
      id: 'DF18 menyatukan keamanan siber, solusi energi, dan teknologi perbankan inti dalam satu mitra — dari Security Operations Center 24/7 hingga PLTS dan sistem core banking.',
      en: 'DF18 brings cyber security, energy solutions, and core banking technology together under one partner — from a 24/7 Security Operations Center to solar power and core banking systems.',
    },
    primaryCta: { id: 'Jelajahi solusi', en: 'Explore solutions' },
    secondaryCta: { id: 'Bicara dengan tim kami', en: 'Talk to our team' },
  },
  pillars: {
    eyebrow: { id: 'Tiga pilar', en: 'Three pillars' },
    title: {
      id: 'Satu mitra untuk keamanan, energi, dan perbankan.',
      en: 'One partner for security, energy, and banking.',
    },
    description: {
      id: 'Setiap pilar dikerjakan tim spesialis, dengan standar keamanan yang sama sejak tahap desain hingga operasional.',
      en: 'Each pillar is run by specialist teams, held to the same security standard from design through operations.',
    },
  } satisfies Heading,
  why: {
    eyebrow: { id: 'Mengapa DF18', en: 'Why DF18' },
    title: {
      id: 'Dibangun di atas standar keamanan yang teruji.',
      en: 'Built on proven security standards.',
    },
    description: {
      id: 'Keamanan bukan fitur tambahan bagi kami — ia adalah cara kami bekerja di setiap proyek.',
      en: "Security isn't an add-on for us — it's how we work on every engagement.",
    },
    items: [
      {
        icon: 'shield-check',
        title: { id: 'ISO/IEC 27001 tersertifikasi', en: 'ISO/IEC 27001 certified' },
        description: {
          id: 'Sistem Manajemen Keamanan Informasi kami tersertifikasi oleh SGS.',
          en: 'Our Information Security Management System is certified by SGS.',
        },
      },
      {
        icon: 'eye',
        title: { id: 'SOC 24/7 & DF18-CSIRT', en: '24/7 SOC & DF18-CSIRT' },
        description: {
          id: 'Pemantauan tanpa henti dan tim tanggap insiden yang siap bergerak kapan pun.',
          en: 'Round-the-clock monitoring and an incident response team ready to move at any hour.',
        },
      },
      {
        icon: 'graduation-cap',
        title: { id: 'Tenaga ahli tersertifikasi', en: 'Certified specialists' },
        description: {
          id: 'Analis dan engineer dengan sertifikasi Splunk, EC-Council CEH, dan OPSWAT.',
          en: 'Analysts and engineers certified by Splunk, EC-Council (CEH), and OPSWAT.',
        },
      },
      {
        icon: 'network',
        title: { id: 'Ekosistem teknologi global', en: 'Global technology ecosystem' },
        description: {
          id: 'Kemitraan dengan Kaspersky, Splunk, Rapid7, CrowdStrike, dan Positive Technologies.',
          en: 'Partnerships with Kaspersky, Splunk, Rapid7, CrowdStrike, and Positive Technologies.',
        },
      },
    ] satisfies { icon: IconName; title: Localized; description: Localized }[],
    statsNote: {
      id: 'Angka bertanda * adalah contoh untuk review desain dan akan diisi melalui CMS.',
      en: 'Figures marked * are design placeholders and will be set through the CMS.',
    },
  },
  services: {
    eyebrow: { id: 'Layanan unggulan', en: 'Featured services' },
    title: {
      id: 'Deteksi, uji, dan respons — dalam satu alur kerja.',
      en: 'Detect, test, and respond — in one workflow.',
    },
    description: {
      id: 'Layanan keamanan siber kami saling terhubung, sehingga temuan dari satu layanan langsung memperkuat layanan lainnya.',
      en: 'Our cyber security services are connected, so findings from one immediately strengthen the others.',
    },
  } satisfies Heading,
  csirt: {
    eyebrow: { id: 'DF18-CSIRT', en: 'DF18-CSIRT' },
    title: {
      id: 'Mengalami insiden siber? Tim kami siap merespons.',
      en: 'Facing a cyber incident? Our team is ready to respond.',
    },
    description: {
      id: 'DF18-CSIRT menangani insiden seperti web defacement, DDoS, malware, dan phishing — mulai dari penerimaan laporan dan analisis hingga pemulihan.',
      en: 'DF18-CSIRT handles incidents such as web defacement, DDoS, malware, and phishing — from intake and analysis through to recovery.',
    },
    incidentTypes: ['Web Defacement', 'DDoS', 'Malware', 'Phishing'],
  } satisfies Heading & { incidentTypes: string[] },
  trust: {
    eyebrow: { id: 'Sertifikasi & kemitraan', en: 'Certifications & partnerships' },
    title: {
      id: 'Diakui oleh standar dan teknologi kelas dunia.',
      en: 'Recognised by world-class standards and technology.',
    },
    description: {
      id: 'Sertifikasi perusahaan, keahlian tim, dan kemitraan vendor yang menopang setiap layanan kami.',
      en: 'The company certifications, team expertise, and vendor partnerships behind every service we deliver.',
    },
  } satisfies Heading,
  posture: {
    eyebrow: { id: 'Transparansi keamanan', en: 'Security transparency' },
    title: {
      id: 'Jangan hanya percaya kata kami. Uji sendiri.',
      en: "Don't just take our word for it. Test it yourself.",
    },
    description: {
      id: 'Situs ini terbuka untuk diuji oleh layanan independen — protokol, kerentanan, hingga performa.',
      en: 'This site is open to testing by independent services — protocols, vulnerabilities, and performance.',
    },
    groups: {
      protocol: { id: 'Protokol & kepatuhan', en: 'Protocols & compliance' },
      vulnerability: { id: 'Pengujian kerentanan', en: 'Vulnerability testing' },
      performance: { id: 'Standar & performa aplikasi', en: 'Application standards & performance' },
    },
  } satisfies Heading & { groups: Record<string, Localized> },
  threats: {
    eyebrow: { id: 'Threat intelligence', en: 'Threat intelligence' },
    title: { id: 'Kerentanan terbaru yang kami pantau.', en: 'Latest vulnerabilities we track.' },
    description: {
      id: 'Ringkasan advisori dari sumber resmi vendor. Feed langsung akan aktif pada fase berikutnya.',
      en: 'A digest of advisories from official vendor sources. The live feed goes online in the next phase.',
    },
  } satisfies Heading,
  contact: {
    eyebrow: { id: 'Mulai sekarang', en: 'Get started' },
    title: {
      id: 'Siap memperkuat fondasi digital Anda?',
      en: 'Ready to strengthen your digital foundation?',
    },
    description: {
      id: 'Ceritakan kebutuhan Anda — tim kami akan membantu memetakan solusi yang paling tepat.',
      en: 'Tell us what you need — our team will help map out the right solution.',
    },
  } satisfies Heading,
}
