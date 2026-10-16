import type { PageInput } from '../../blocks'
import { html } from '../html'

const reportAction = {
  label: { id: 'Laporkan insiden', en: 'Report an incident' },
  href: '/csirt/report-incident',
  variant: 'danger',
} as const

const rfcAction = {
  label: { id: 'Dokumen RFC 2350', en: 'RFC 2350 document' },
  href: '/csirt/rfc2350',
  variant: 'secondary',
} as const

const pgpHeading = {
  eyebrow: { id: 'Komunikasi aman', en: 'Secure communication' },
  title: { id: 'Kunci publik PGP DF18-CSIRT', en: 'DF18-CSIRT PGP public key' },
  description: {
    id: 'Gunakan kunci ini untuk mengenkripsi informasi sensitif, terbatas, atau rahasia yang Anda kirim ke sirt@csirt.df18.co.id. Selalu cocokkan fingerprint sebelum menggunakannya.',
    en: 'Use this key to encrypt sensitive, restricted, or confidential information you send to sirt@csirt.df18.co.id. Always verify the fingerprint before using it.',
  },
}

export const csirtHomePage: PageInput = {
  site: 'csirt',
  slug: 'home',
  title: { id: 'DF18-CSIRT', en: 'DF18-CSIRT' },
  seo: {
    title: {
      id: 'DF18-CSIRT — Tim Tanggap Insiden Siber PT Duta Firza Mulia',
      en: 'DF18-CSIRT — PT Duta Firza Mulia Cyber Incident Response Team',
    },
    description: {
      id: 'DF18-CSIRT adalah tim tanggap insiden keamanan siber PT Duta Firza Mulia. Laporkan insiden siber ke sirt@csirt.df18.co.id.',
      en: 'DF18-CSIRT is the cyber security incident response team of PT Duta Firza Mulia. Report cyber incidents to sirt@csirt.df18.co.id.',
    },
  },
  blocks: [
    {
      id: 'hero',
      type: 'pageHero',
      data: {
        visual: 'emblem',
        eyebrow: { id: 'DF18-CSIRT', en: 'DF18-CSIRT' },
        title: {
          id: 'Lindungi Transformasi Digital dan Sumber Daya Perusahaan Anda',
          en: 'Protect Your Digital Transformation and Enterprise Resources',
        },
        description: {
          id: 'Mari lindungi transformasi digital dan sumber daya digital perusahaan Anda bersama layanan tim tanggap insiden kami yang proaktif dan responsif, untuk membantu Anda menangani insiden siber di organisasi atau perusahaan Anda.',
          en: 'Let’s protect your company’s digital transformation and digital resources with our proactive and responsive incident response team services to help you handle cyber incidents in your organization or company.',
        },
        actions: [reportAction, rfcAction],
      },
    },
    {
      id: 'services',
      type: 'featureGrid',
      data: {
        eyebrow: { id: 'Layanan', en: 'Services' },
        title: { id: 'Layanan DF18-CSIRT', en: 'DF18-CSIRT services' },
        description: {
          id: 'Layanan utama dan layanan tambahan DF18-CSIRT sebagaimana tercantum dalam dokumen RFC 2350.',
          en: 'DF18-CSIRT’s main and additional services, as set out in its RFC 2350 document.',
        },
        items: [
          {
            icon: 'siren',
            title: { id: 'Peringatan keamanan siber', en: 'Cyber security alerts' },
            description: {
              id: 'Layanan utama: pemberian peringatan adanya insiden siber kepada pemilik sistem elektronik.',
              en: 'Main service: alerts about cyber incidents issued to electronic-system owners.',
            },
          },
          {
            icon: 'shield',
            title: { id: 'Penanganan insiden siber', en: 'Cyber incident handling' },
            description: {
              id: 'Layanan utama: menerima, menanggapi, dan menganalisis insiden siber.',
              en: 'Main service: receiving, responding to, and analyzing cyber incidents.',
            },
          },
          {
            icon: 'bug',
            title: {
              id: 'Penanganan kerawanan sistem elektronik',
              en: 'Electronic-system vulnerability handling',
            },
            description: {
              id: 'Koordinasi, analisis, dan rekomendasi teknis untuk memperkuat kendali keamanan, baik teknis maupun non-teknis (kebijakan dan tata kelola).',
              en: 'Coordination, analysis, and technical recommendations to strengthen security controls, both technical and non-technical (policy and governance).',
            },
          },
          {
            icon: 'radar',
            title: { id: 'Pemberitahuan potensi ancaman', en: 'Threat observation notices' },
            description: {
              id: 'Informasi kepada konstituen tentang ancaman terhadap sistem elektronik yang dapat muncul akibat perkembangan teknologi, politik, ekonomi, dan lainnya.',
              en: 'Notices to the constituency about threats to electronic systems that may arise from technological, political, economic, and other developments.',
            },
          },
          {
            icon: 'activity',
            title: { id: 'Pendeteksian serangan', en: 'Attack detection' },
            description: {
              id: 'Sistem pendeteksian untuk menilai apakah sistem aman atau berisiko, sehingga penanggulangan dapat dilakukan sedini mungkin.',
              en: 'Detection systems that assess whether systems are secure or at risk, so countermeasures can be taken as early as possible.',
            },
          },
          {
            icon: 'graduation-cap',
            title: { id: 'Kesadaran keamanan siber', en: 'Security awareness' },
            description: {
              id: 'Webinar mengenai isu keamanan sistem informasi untuk membangun kesadaran dan kepedulian terhadap keamanan siber.',
              en: 'Webinars on information security issues that build awareness of and care for cyber security.',
            },
          },
        ],
        columns: 3,
        withStats: false,
      },
    },
    {
      id: 'report',
      type: 'csirtCallout',
      data: {
        eyebrow: { id: 'Lapor insiden', en: 'Report an incident' },
        title: { id: 'Mengalami insiden siber?', en: 'Experiencing a cyber incident?' },
        description: {
          id: 'DF18-CSIRT memiliki otoritas untuk menangani insiden berikut. Dukungan yang diberikan dapat bervariasi bergantung pada jenis dan dampak insiden.',
          en: 'DF18-CSIRT has the authority to handle the following incidents. The support provided may vary depending on the type and impact of the incident.',
        },
        incidentTypes: ['Web Defacement', 'DDoS', 'Malware', 'Phishing'],
        actions: [reportAction, rfcAction],
      },
    },
    {
      id: 'how-to-report',
      type: 'steps',
      data: {
        eyebrow: { id: 'Cara melapor', en: 'How to report' },
        title: {
          id: 'Melaporkan insiden dalam empat langkah.',
          en: 'Reporting an incident in four steps.',
        },
        items: [
          {
            title: { id: 'Siapkan informasi minimum', en: 'Prepare the minimum information' },
            description: {
              id: 'Identitas pelapor, tipe laporan, waktu terjadinya insiden, tipe insiden, serta deskripsi insiden disertai bukti (screenshot, nama domain, URL, e-mail, dan lain-lain).',
              en: 'Your identity, the report type, when the incident occurred, the incident type, and a description of the incident with evidence (screenshots, domain names, URLs, emails, and so on).',
            },
          },
          {
            title: { id: 'Kirim ke sirt@csirt.df18.co.id', en: 'Send it to sirt@csirt.df18.co.id' },
            description: {
              id: 'Kirimkan laporan melalui e-mail. Enkripsi informasi yang sensitif, terbatas, atau rahasia dengan kunci publik PGP DF18-CSIRT.',
              en: 'Send your report by email. Encrypt sensitive, restricted, or confidential information with the DF18-CSIRT PGP public key.',
            },
          },
          {
            title: {
              id: 'Tim menerima, menganalisis, dan menanggapi',
              en: 'We receive, analyze, and respond',
            },
            description: {
              id: 'DF18-CSIRT menerima laporan Anda, menganalisis insiden, dan menanggapinya. Dukungan yang diberikan bergantung pada jenis dan dampak insiden.',
              en: 'DF18-CSIRT receives your report, analyzes the incident, and responds. The support provided depends on the type and impact of the incident.',
            },
          },
          {
            title: { id: 'Pemulihan & tindak lanjut', en: 'Recovery & follow-up' },
            description: {
              id: 'DF18-CSIRT mendukung mitigasi, analisis dampak, dan pemulihan pascainsiden, termasuk rekomendasi teknis untuk memperkuat kendali keamanan.',
              en: 'DF18-CSIRT supports mitigation, impact analysis, and post-incident recovery, including technical recommendations to strengthen security controls.',
            },
          },
        ],
      },
    },
    {
      id: 'about',
      type: 'richText',
      data: {
        content: html(
          `
<h2>Tentang DF18-CSIRT</h2>
<p>DF18-CSIRT adalah tim tanggap insiden keamanan siber yang berdedikasi melindungi aset dan infrastruktur digital Anda. Kami berkomitmen menyediakan layanan keamanan siber yang proaktif dan reaktif untuk menjaga integritas, kerahasiaan, dan ketersediaan sistem Anda.</p>
<p>Di dunia digital yang terus berubah, keamanan siber adalah prioritas utama. Layanan CSIRT kami menjadi garda terdepan Anda, merespons insiden keamanan secara cepat dan efektif untuk meminimalkan dampak dan memulihkan operasional Anda. Kami tidak hanya bereaksi — kami membangun ketahanan siber Anda agar siap menghadapi ancaman di masa depan.</p>
<h3>Konstituen</h3>
<p>Konstituen DF18-CSIRT meliputi seluruh pengguna yang menggunakan layanan keamanan dan sistem informasi, meliputi karyawan dan perusahaan, yaitu PT Duta Firza Mulia.</p>
<h3>Visi</h3>
<blockquote><p>Menjadi tim tanggap insiden siber yang unggul dan terpercaya dalam melindungi infrastruktur sektor industri, guna menjamin keberlangsungan operasional dan keamanan nasional.</p></blockquote>
<p>Informasi selengkapnya mengenai DF18-CSIRT tersedia dalam <a href="/csirt/rfc2350">dokumen RFC 2350 DF18-CSIRT</a>.</p>
`,
          `
<h2>About DF18-CSIRT</h2>
<p>DF18-CSIRT is a cybersecurity incident response team dedicated to protecting your digital assets and infrastructure. We are committed to providing proactive and reactive cybersecurity services to maintain the integrity, confidentiality, and availability of your systems.</p>
<p>In an ever-changing digital world, cybersecurity is a top priority. Our CSIRT service is your frontline, responding quickly and effectively to security incidents to minimize impact and restore your operations. We don’t just react, we build your cyber resilience to be ready for future threats.</p>
<h3>Constituency</h3>
<p>The DF18-CSIRT constituency comprises all users of the security services and information systems, including employees and the company, namely PT Duta Firza Mulia.</p>
<h3>Vision</h3>
<blockquote><p>To be an outstanding and trusted cyber incident response team in protecting industrial-sector infrastructure, ensuring operational continuity and national security.</p></blockquote>
<p>Find out more about DF18-CSIRT in the <a href="/csirt/rfc2350">DF18-CSIRT RFC 2350 document</a>.</p>
`,
        ),
        toc: false,
      },
    },
    { id: 'pgp', type: 'pgpKey', data: pgpHeading },
    {
      id: 'threats',
      type: 'threatFeed',
      data: {
        eyebrow: { id: 'Threat feed', en: 'Threat feed' },
        title: { id: 'Ancaman dan kerentanan terbaru.', en: 'Latest threats and vulnerabilities.' },
        description: {
          id: 'Peringatan kerentanan dan informasi ancaman yang dipantau tim DF18-CSIRT dari sumber resmi.',
          en: 'Vulnerability alerts and threat information monitored by the DF18-CSIRT team from official sources.',
        },
        limit: 5,
        layout: 'compact',
      },
    },
  ],
}

/** Interim reporting page (email + PGP) until the online incident form ships. */
export const csirtReportPage: PageInput = {
  site: 'csirt',
  slug: 'report-incident',
  title: { id: 'Lapor Insiden Siber', en: 'Report a Cyber Incident' },
  seo: {
    description: {
      id: 'Cara melaporkan insiden keamanan siber kepada DF18-CSIRT melalui sirt@csirt.df18.co.id, termasuk informasi minimum dan enkripsi PGP.',
      en: 'How to report a cyber security incident to DF18-CSIRT at sirt@csirt.df18.co.id, including the minimum information and PGP encryption.',
    },
  },
  blocks: [
    {
      id: 'hero',
      type: 'pageHero',
      data: {
        eyebrow: { id: 'DF18-CSIRT', en: 'DF18-CSIRT' },
        title: { id: 'Lapor Insiden Siber', en: 'Report a Cyber Incident' },
        description: {
          id: 'Laporan insiden keamanan siber diterima melalui e-mail sirt@csirt.df18.co.id. Enkripsi informasi sensitif dengan kunci publik PGP DF18-CSIRT.',
          en: 'Cyber security incident reports are received by email at sirt@csirt.df18.co.id. Encrypt sensitive information with the DF18-CSIRT PGP public key.',
        },
        actions: [
          {
            label: { id: 'Isi formulir laporan', en: 'Fill in the report form' },
            href: '#incident-form',
            variant: 'danger',
          },
          {
            label: { id: 'Kirim laporan via e-mail', en: 'Send a report by email' },
            href: 'mailto:sirt@csirt.df18.co.id',
            variant: 'secondary',
          },
          {
            label: { id: 'Telepon +62 21 3973 1540', en: 'Call +62 21 3973 1540' },
            href: 'tel:+622139731540',
            variant: 'secondary',
          },
        ],
      },
    },
    {
      id: 'incident-form',
      type: 'incidentForm',
      data: {
        eyebrow: { id: 'Formulir aduan insiden siber', en: 'Cyber incident report form' },
        title: { id: 'Laporkan insiden ke DF18-CSIRT', en: 'Report an incident to DF18-CSIRT' },
        description: {
          id: 'Isi formulir berikut sesuai RFC 2350 DF18-CSIRT. Laporan langsung masuk ke tim CSIRT dan Anda menerima ID pelacakan melalui e-mail.',
          en: 'Complete this form as described in the DF18-CSIRT RFC 2350. Your report goes straight to the CSIRT team and you receive a tracking ID by email.',
        },
      },
    },
    {
      id: 'how-to-report',
      type: 'richText',
      data: {
        content: html(
          `
<h2>Cara melaporkan insiden</h2>
<p>Kirimkan laporan insiden keamanan siber ke <a href="mailto:sirt@csirt.df18.co.id">sirt@csirt.df18.co.id</a>. Sesuai dokumen RFC 2350 DF18-CSIRT (bagian 6), laporan sekurang-kurangnya memuat:</p>
<ul>
<li>Identitas pelapor;</li>
<li>Tipe laporan;</li>
<li>Waktu terjadinya insiden;</li>
<li>Tipe insiden;</li>
<li>Deskripsi insiden disertai bukti (screenshot, nama domain, URL, e-mail, dan lain-lain);</li>
<li>atau informasi lain sesuai dengan ketentuan yang berlaku.</li>
</ul>
<p>DF18-CSIRT memiliki otoritas untuk menangani insiden web defacement, DDoS, malware, dan phishing. Dukungan yang diberikan dapat bervariasi bergantung pada jenis dan dampak insiden.</p>

<h2>Lindungi informasi sensitif</h2>
<p>Untuk komunikasi biasa, Anda dapat menggunakan e-mail tanpa enkripsi atau telepon. Untuk informasi yang bersifat sensitif, terbatas, atau rahasia, enkripsi e-mail Anda dengan kunci publik PGP DF18-CSIRT:</p>
<ul>
<li>ID kunci: 0xE5ED86CF1777B075</li>
<li>Fingerprint: DE21 B636 5D54 6759 2468 CA73 E5ED 86CF 1777 B075</li>
<li>File kunci: <a href="https://csirt.df18.co.id/pgp-key.asc">https://csirt.df18.co.id/pgp-key.asc</a></li>
</ul>
<p>Selalu cocokkan fingerprint sebelum menggunakan kunci. Blok kunci publik lengkap juga tercantum di halaman ini.</p>

<h2>Jam layanan dan kontak</h2>
<p>DF18-CSIRT dapat dihubungi melalui e-mail <a href="mailto:sirt@csirt.df18.co.id">sirt@csirt.df18.co.id</a> atau telepon <a href="tel:+622139731540">+62 21 3973 1540</a> pada hari Senin–Jumat pukul 08.00–17.00 WIB. Jika terdapat hal-hal yang mendesak di luar jam tersebut, penanganan tetap dapat dilakukan.</p>
<p>Informasi selengkapnya tersedia dalam <a href="/csirt/rfc2350">dokumen RFC 2350 DF18-CSIRT</a>.</p>
`,
          `
<h2>How to report an incident</h2>
<p>Send cyber security incident reports to <a href="mailto:sirt@csirt.df18.co.id">sirt@csirt.df18.co.id</a>. As set out in the DF18-CSIRT RFC 2350 document (section 6), a report should include at least:</p>
<ul>
<li>The reporter’s identity;</li>
<li>The report type;</li>
<li>When the incident occurred;</li>
<li>The incident type;</li>
<li>A description of the incident with evidence (screenshots, domain names, URLs, emails, and so on);</li>
<li>or any other information required under applicable provisions.</li>
</ul>
<p>DF18-CSIRT has the authority to handle web defacement, DDoS, malware, and phishing incidents. The support provided may vary depending on the type and impact of the incident.</p>

<h2>Protect sensitive information</h2>
<p>For routine communication you can use unencrypted email or the phone. For sensitive, restricted, or confidential information, encrypt your email with the DF18-CSIRT PGP public key:</p>
<ul>
<li>Key ID: 0xE5ED86CF1777B075</li>
<li>Fingerprint: DE21 B636 5D54 6759 2468 CA73 E5ED 86CF 1777 B075</li>
<li>Key file: <a href="https://csirt.df18.co.id/pgp-key.asc">https://csirt.df18.co.id/pgp-key.asc</a></li>
</ul>
<p>Always verify the fingerprint before using the key. The full public key block is also shown on this page.</p>

<h2>Hours and contact</h2>
<p>DF18-CSIRT can be reached by email at <a href="mailto:sirt@csirt.df18.co.id">sirt@csirt.df18.co.id</a> or by phone on <a href="tel:+622139731540">+62 21 3973 1540</a>, Monday–Friday, 08:00–17:00 WIB. Urgent matters outside these hours can still be handled.</p>
<p>For more information, see the <a href="/csirt/rfc2350">DF18-CSIRT RFC 2350 document</a>.</p>
`,
        ),
        toc: false,
      },
    },
    { id: 'pgp', type: 'pgpKey', data: pgpHeading },
  ],
}
