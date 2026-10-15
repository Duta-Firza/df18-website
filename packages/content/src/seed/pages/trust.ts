import type { PageInput } from '../../blocks'
import { home } from '../home-copy'
import { html } from '../html'

export const trustPage: PageInput = {
  site: 'corporate',
  slug: 'trust',
  title: { id: 'Trust Center', en: 'Trust Center' },
  seo: {
    description: {
      id: 'Komitmen keamanan DF18: SMKI bersertifikat ISO/IEC 27001, SOC 24/7, DF18-CSIRT, komunikasi terenkripsi PGP, dan pengungkapan kerentanan yang bertanggung jawab.',
      en: "DF18's security commitments: an ISO/IEC 27001-certified ISMS, a 24/7 SOC, DF18-CSIRT, PGP-encrypted communication, and responsible vulnerability disclosure.",
    },
  },
  blocks: [
    {
      id: 'hero',
      type: 'pageHero',
      data: {
        visual: 'emblem',
        eyebrow: { id: 'Trust Center', en: 'Trust Center' },
        title: { id: 'Keamanan yang dapat Anda verifikasi.', en: 'Security you can verify.' },
        description: {
          id: 'Bagaimana DF18 menjaga keamanan informasi — mulai dari sistem manajemen bersertifikat ISO/IEC 27001 dan pemantauan SOC 24/7 hingga jalur aman untuk melaporkan kerentanan.',
          en: 'How DF18 safeguards information — from an ISO/IEC 27001-certified management system and 24/7 SOC monitoring to a secure channel for reporting vulnerabilities.',
        },
        actions: [
          {
            label: { id: 'Laporkan kerentanan', en: 'Report a vulnerability' },
            href: 'mailto:sirt@csirt.df18.co.id',
            variant: 'primary',
          },
          {
            label: { id: 'Dokumen RFC 2350', en: 'RFC 2350 document' },
            href: '/csirt/rfc2350',
            variant: 'secondary',
          },
        ],
        draft: true,
      },
    },
    {
      id: 'commitments',
      type: 'featureGrid',
      data: {
        eyebrow: { id: 'Komitmen keamanan', en: 'Security commitments' },
        title: {
          id: 'Cara kami melindungi informasi Anda dan informasi kami.',
          en: 'How we protect your information and ours.',
        },
        items: [
          {
            icon: 'shield-check',
            title: { id: 'SMKI bersertifikat ISO/IEC 27001', en: 'ISO/IEC 27001-certified ISMS' },
            description: {
              id: 'Sistem Manajemen Keamanan Informasi DF18 tersertifikasi ISO/IEC 27001 oleh SGS.',
              en: "DF18's Information Security Management System is certified to ISO/IEC 27001 by SGS.",
            },
          },
          {
            icon: 'eye',
            title: { id: 'Security Operations Center 24/7', en: '24/7 Security Operations Center' },
            description: {
              id: 'SOC kami beroperasi 24 jam sehari, 7 hari seminggu untuk memantau dan menindaklanjuti ancaman siber.',
              en: 'Our SOC operates 24 hours a day, 7 days a week to monitor and act on cyber threats.',
            },
          },
          {
            icon: 'siren',
            title: { id: 'Tanggap insiden DF18-CSIRT', en: 'DF18-CSIRT incident response' },
            description: {
              id: 'DF18-CSIRT menerima, menanggapi, dan menganalisis insiden siber. Profil layanannya dipublikasikan dalam dokumen RFC 2350.',
              en: 'DF18-CSIRT receives, responds to, and analyzes cyber incidents. Its service profile is published in an RFC 2350 document.',
            },
            href: '/csirt/rfc2350',
          },
          {
            icon: 'lock',
            title: { id: 'Komunikasi terenkripsi PGP', en: 'PGP-encrypted communication' },
            description: {
              id: 'Informasi sensitif, terbatas, atau rahasia dapat dikirim ke DF18-CSIRT dengan enkripsi PGP. Kunci publik dan fingerprint-nya tercantum di halaman ini.',
              en: 'Sensitive, restricted, or confidential information can be sent to DF18-CSIRT encrypted with PGP. The public key and its fingerprint are listed on this page.',
            },
          },
          {
            icon: 'scan-search',
            title: {
              id: 'Postur keamanan yang dapat diuji',
              en: 'A publicly testable security posture',
            },
            description: {
              id: 'Situs ini menerapkan HTTP security headers yang ketat dan terbuka untuk diuji siapa pun melalui layanan independen seperti SecurityHeaders dan Qualys SSL Labs.',
              en: 'This site enforces strict HTTP security headers and is open for anyone to test through independent services such as SecurityHeaders and Qualys SSL Labs.',
            },
          },
          {
            icon: 'bug',
            title: { id: 'Jalur pelaporan kerentanan', en: 'A vulnerability reporting channel' },
            description: {
              id: 'Menemukan kerentanan pada sistem DF18? Laporkan secara aman dan bertanggung jawab kepada DF18-CSIRT.',
              en: 'Found a vulnerability in a DF18 system? Report it securely and responsibly to DF18-CSIRT.',
            },
          },
        ],
        columns: 2,
        withStats: false,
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
      id: 'pgp',
      type: 'pgpKey',
      data: {
        eyebrow: { id: 'DF18-CSIRT', en: 'DF18-CSIRT' },
        title: { id: 'Kunci publik PGP DF18-CSIRT', en: 'DF18-CSIRT PGP public key' },
        description: {
          id: 'Gunakan kunci ini untuk mengenkripsi informasi sensitif yang Anda kirim ke sirt@csirt.df18.co.id. Selalu cocokkan fingerprint sebelum menggunakannya.',
          en: 'Use this key to encrypt sensitive information you send to sirt@csirt.df18.co.id. Always verify the fingerprint before using it.',
        },
      },
    },
    {
      id: 'disclosure',
      type: 'richText',
      data: {
        content: html(
          `
<h2>Pengungkapan kerentanan yang bertanggung jawab</h2>
<p>Kami menghargai peran peneliti keamanan dan masyarakat dalam menjaga keamanan sistem DF18. Jika Anda menemukan potensi kerentanan pada situs web atau sistem milik DF18, mohon laporkan kepada kami secara bertanggung jawab agar kami dapat menyelidiki dan memperbaikinya.</p>
<h3>Cara melaporkan</h3>
<ul>
<li>Kirim laporan Anda ke <a href="mailto:sirt@csirt.df18.co.id">sirt@csirt.df18.co.id</a>.</li>
<li>Enkripsi laporan dengan kunci publik PGP DF18-CSIRT (ID kunci 0xE5ED86CF1777B075) yang tercantum di halaman ini, terutama jika laporan memuat detail teknis atau data sensitif.</li>
</ul>
<h3>Informasi yang perlu disertakan</h3>
<ul>
<li>Sistem, URL, atau komponen yang terdampak;</li>
<li>Jenis kerentanan dan perkiraan dampaknya;</li>
<li>Langkah-langkah untuk mereproduksi temuan, beserta bukti pendukung (misalnya screenshot, permintaan dan respons HTTP, atau proof of concept);</li>
<li>Waktu temuan serta kontak yang dapat kami hubungi untuk klarifikasi.</li>
</ul>
<h3>Yang kami minta dari Anda</h3>
<ul>
<li>Jangan mengakses, mengunduh, mengubah, atau menghapus data milik DF18 maupun pihak lain;</li>
<li>Jangan melakukan tindakan yang dapat mengganggu layanan, seperti serangan denial of service, pengujian beban berlebihan, atau pengiriman spam;</li>
<li>Jangan mengungkapkan kerentanan kepada publik atau pihak lain sebelum kami selesai memperbaikinya.</li>
</ul>
<p>Sesuai dokumen RFC 2350 DF18-CSIRT, seluruh informasi yang diterima DF18-CSIRT akan dirahasiakan. Kami dapat menghubungi Anda untuk meminta klarifikasi lebih lanjut.</p>
<p>Untuk melaporkan insiden siber yang sedang berlangsung, gunakan halaman <a href="/csirt/report-incident">Lapor Insiden Siber</a>.</p>
`,
          `
<h2>Responsible disclosure</h2>
<p>We value the role security researchers and the wider community play in keeping DF18 systems secure. If you discover a potential vulnerability in a DF18 website or system, please report it to us responsibly so we can investigate and fix it.</p>
<h3>How to report</h3>
<ul>
<li>Send your report to <a href="mailto:sirt@csirt.df18.co.id">sirt@csirt.df18.co.id</a>.</li>
<li>Encrypt your report with the DF18-CSIRT PGP public key (key ID 0xE5ED86CF1777B075) listed on this page, especially if it contains technical details or sensitive data.</li>
</ul>
<h3>What to include</h3>
<ul>
<li>The affected system, URL, or component;</li>
<li>The type of vulnerability and its likely impact;</li>
<li>Steps to reproduce the finding, with supporting evidence (for example screenshots, HTTP requests and responses, or a proof of concept);</li>
<li>When you found it, and how we can contact you for clarification.</li>
</ul>
<h3>What we ask of you</h3>
<ul>
<li>Do not access, download, modify, or delete data belonging to DF18 or anyone else;</li>
<li>Do not take any action that could disrupt our services, such as denial-of-service attacks, excessive load testing, or spam;</li>
<li>Do not disclose the vulnerability publicly or to anyone else before we have fixed it.</li>
</ul>
<p>As stated in the DF18-CSIRT RFC 2350 document, all information received by DF18-CSIRT is kept confidential. We may contact you to ask for further clarification.</p>
<p>To report a cyber incident that is in progress, use the <a href="/csirt/report-incident">Report a Cyber Incident</a> page.</p>
`,
        ),
        toc: false,
      },
    },
    {
      id: 'contact',
      type: 'cta',
      data: {
        eyebrow: { id: 'Pertanyaan keamanan', en: 'Security questions' },
        title: {
          id: 'Ingin tahu lebih banyak tentang praktik keamanan kami?',
          en: 'Want to know more about our security practices?',
        },
        description: {
          id: 'Hubungi tim kami untuk pertanyaan seputar keamanan informasi di DF18. Untuk insiden siber, gunakan jalur DF18-CSIRT.',
          en: 'Contact our team with questions about information security at DF18. For cyber incidents, use the DF18-CSIRT channel.',
        },
        actions: [
          { label: { id: 'Hubungi kami', en: 'Contact us' }, href: '/contact', variant: 'primary' },
          {
            label: { id: 'Laporkan insiden', en: 'Report an incident' },
            href: '/csirt/report-incident',
            variant: 'danger',
          },
        ],
        showContact: true,
      },
    },
  ],
}
