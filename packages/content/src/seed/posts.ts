import type { Post } from '../types'
import { html } from './html'

export const posts: Post[] = [
  {
    slug: 'website-baru-df18',
    type: 'news',
    title: {
      id: 'DF18 Meluncurkan Website Baru: Satu Situs untuk Tiga Pilar',
      en: 'DF18 Launches Its New Website: One Site for Three Pillars',
    },
    excerpt: {
      id: 'Website baru DF18 menyatukan Cyber Security, Digital Power, dan Core Banking dalam satu situs dwibahasa, lengkap dengan DF18-CSIRT yang kini terintegrasi dan RFC 2350 versi 1.1.',
      en: "DF18's new website brings Cyber Security, Digital Power, and Core Banking together in one bilingual site, with DF18-CSIRT now integrated and RFC 2350 updated to version 1.1.",
    },
    content: html(
      `
<p>PT Duta Firza Mulia (DF18) meluncurkan website baru di <a href="https://df18.co.id">df18.co.id</a>. Website ini dirancang ulang untuk mencerminkan DF18 saat ini: satu mitra untuk tiga pilar — Cyber Security, Digital Power, dan Core Banking.</p>
<h2>Satu situs untuk tiga pilar</h2>
<p>Seluruh informasi tentang solusi DF18 kini tersedia di satu tempat. Pilar Cyber Security mencakup layanan seperti Security Operations Center (SOC), Managed Detection and Response (MDR), vulnerability assessment, dan penetration testing. Pilar Digital Power menghadirkan solusi energi dan kelistrikan, mulai dari PLTS, sistem penyimpanan energi baterai, dan sistem kelistrikan hingga pemantauan energi cerdas. Pilar Core Banking mendukung implementasi, modernisasi, dan pengelolaan sistem perbankan inti. Ketiganya dapat dijelajahi melalui halaman <a href="/solutions">Solusi</a>.</p>
<h2>DF18-CSIRT kini terintegrasi</h2>
<p>Halaman DF18-CSIRT kini menjadi bagian dari website DF18, dan alamat <a href="https://csirt.df18.co.id">csirt.df18.co.id</a> tetap dapat digunakan seperti biasa. Bersamaan dengan peluncuran ini, dokumen <a href="/csirt/rfc2350">RFC 2350 DF18-CSIRT</a> diperbarui ke versi 1.1 dengan alamat dan nomor kontak terkini, serta kini tersedia dalam Bahasa Indonesia dan Bahasa Inggris. Laporan insiden siber tetap dapat dikirimkan ke sirt@csirt.df18.co.id, dengan enkripsi PGP untuk informasi yang sensitif.</p>
<h2>Halaman threat intelligence</h2>
<p>Website baru juga dilengkapi halaman <a href="/threat-intel">Threat Intelligence</a> yang menghimpun advisori kerentanan dan kabar ancaman siber dari sumber resmi vendor dan komunitas keamanan. Halaman ini diperbarui secara otomatis sehingga pengunjung dapat memantau perkembangan ancaman terbaru di satu tempat.</p>
<h2>Tersedia dalam dua bahasa</h2>
<p>Konten website tersedia dalam Bahasa Indonesia dan Bahasa Inggris, sehingga lebih mudah diakses oleh klien dan mitra di dalam maupun di luar negeri. Informasi tentang sertifikasi ISO/IEC 27001, kunci publik PGP DF18-CSIRT, dan tautan uji keamanan independen untuk situs ini juga dapat ditemukan di halaman <a href="/trust">Trust Center</a>.</p>
<p>Untuk pertanyaan mengenai layanan DF18, silakan hubungi kami melalui halaman <a href="/contact">Kontak</a> atau e-mail <a href="mailto:info@df18.co.id">info@df18.co.id</a>.</p>
`,
      `
<p>PT Duta Firza Mulia (DF18) has launched its new website at <a href="https://df18.co.id">df18.co.id</a>. The site has been redesigned to reflect DF18 today: one partner for three pillars — Cyber Security, Digital Power, and Core Banking.</p>
<h2>One site for three pillars</h2>
<p>Everything about DF18's solutions is now in one place. The Cyber Security pillar covers services such as our Security Operations Center (SOC), Managed Detection and Response (MDR), vulnerability assessment, and penetration testing. The Digital Power pillar delivers energy and electrical solutions, from solar PV, battery energy storage, and power systems to smart energy monitoring. The Core Banking pillar supports the implementation, modernization, and operation of core banking systems. All three can be explored on the <a href="/solutions">Solutions</a> page.</p>
<h2>DF18-CSIRT is now integrated</h2>
<p>The DF18-CSIRT pages are now part of the DF18 website, and the <a href="https://csirt.df18.co.id">csirt.df18.co.id</a> address continues to work as before. Alongside the launch, the <a href="/csirt/rfc2350">DF18-CSIRT RFC 2350 document</a> has been updated to version 1.1 with current address and contact details, and is now available in both Bahasa Indonesia and English. Cyber incident reports can still be sent to sirt@csirt.df18.co.id, with PGP encryption for sensitive information.</p>
<h2>A threat intelligence page</h2>
<p>The new website also includes a <a href="/threat-intel">Threat Intelligence</a> page that brings together vulnerability advisories and cyber threat news from official vendor and security-community sources. It is updated automatically, so visitors can follow the latest threat developments in one place.</p>
<h2>Available in two languages</h2>
<p>The website's content is available in Bahasa Indonesia and English, making it easier for clients and partners in Indonesia and abroad to find what they need. Information on our ISO/IEC 27001 certification, the DF18-CSIRT PGP public key, and independent security tests of this site can be found on the <a href="/trust">Trust Center</a> page.</p>
<p>For questions about DF18's services, please reach us through the <a href="/contact">Contact</a> page or at <a href="mailto:info@df18.co.id">info@df18.co.id</a>.</p>
`,
    ),
    tags: ['company'],
    author: 'DF18',
    publishedAt: '2026-10-15T08:00:00.000Z',
    status: 'published',
  },
]
