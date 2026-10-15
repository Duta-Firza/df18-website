import type { PageInput } from '../../blocks'
import { home } from '../home-copy'
import { html } from '../html'

export const aboutPage: PageInput = {
  site: 'corporate',
  slug: 'about',
  title: { id: 'Tentang Kami', en: 'About Us' },
  seo: {
    description: {
      id: 'PT Duta Firza Mulia (DF18) adalah perusahaan berbasis di Jakarta yang menghadirkan solusi Cyber Security, Digital Power, dan Core Banking secara terintegrasi.',
      en: 'PT Duta Firza Mulia (DF18) is a Jakarta-based company delivering integrated Cyber Security, Digital Power, and Core Banking solutions.',
    },
  },
  blocks: [
    {
      id: 'hero',
      type: 'pageHero',
      data: {
        visual: 'emblem',
        eyebrow: { id: 'Tentang DF18', en: 'About DF18' },
        title: {
          id: 'Memperkokoh fondasi digital Indonesia.',
          en: "Fortifying Indonesia's digital foundations.",
        },
        description: {
          id: 'PT Duta Firza Mulia (DF18) adalah perusahaan berbasis di Jakarta yang menghadirkan solusi Cyber Security, Digital Power, dan Core Banking secara terintegrasi.',
          en: 'PT Duta Firza Mulia (DF18) is a Jakarta-based company delivering integrated Cyber Security, Digital Power, and Core Banking solutions.',
        },
        actions: [
          {
            label: { id: 'Jelajahi solusi', en: 'Explore solutions' },
            href: '/solutions',
            variant: 'primary',
          },
          {
            label: { id: 'Hubungi kami', en: 'Contact us' },
            href: '/contact',
            variant: 'secondary',
          },
        ],
        draft: true,
      },
    },
    {
      id: 'profile',
      type: 'richText',
      data: {
        content: html(
          `
<h2>Siapa kami</h2>
<p>PT Duta Firza Mulia (DF18) adalah perusahaan konsultan teknologi informasi yang berbasis di Jakarta. Melalui tiga pilar — Cyber Security, Digital Power, dan Core Banking — DF18 membantu organisasi di Indonesia membangun fondasi digital yang aman, bertenaga, dan andal.</p>
<p>Di pilar Cyber Security, DF18 memiliki keahlian mendalam dalam layanan Managed Detection &amp; Response (MDR) dan Security Operations Center (SOC). Tim kami memadukan teknologi mutakhir dengan wawasan strategis untuk mendeteksi, menganalisis, dan merespons ancaman siber secara proaktif, sehingga aset digital klien tetap terlindungi di tengah lanskap ancaman yang terus berubah. Keahlian keamanan ini juga menjadi landasan dua pilar lainnya: Digital Power menghadirkan PLTS, sistem penyimpanan energi baterai, sistem kelistrikan, dan pemantauan energi cerdas, sedangkan Core Banking mendukung implementasi, modernisasi, dan pengelolaan sistem perbankan inti — keduanya dengan standar keamanan yang sama.</p>
<p>DF18 berkomitmen memperkokoh infrastruktur digital Indonesia dan membantu setiap organisasi mengubah postur keamanannya menjadi sebuah <strong>Digital Fortress (DF18)</strong> yang kokoh: terlindungi, terpantau, dan terus berkembang.</p>
`,
          `
<h2>Who we are</h2>
<p>PT Duta Firza Mulia (DF18) is a Jakarta-based IT consultancy. Through three pillars — Cyber Security, Digital Power, and Core Banking — DF18 helps organizations across Indonesia build digital foundations that are secure, powered, and resilient.</p>
<p>In Cyber Security, DF18 brings deep expertise in Managed Detection &amp; Response (MDR) and Security Operations Center (SOC) services. Our team combines cutting-edge technology with strategic insight to proactively detect, analyze, and respond to cyber threats, keeping our clients’ digital assets secure in an ever-evolving threat landscape. That security expertise also underpins our other two pillars: Digital Power delivers solar PV, battery energy storage, power systems, and smart energy monitoring, while Core Banking supports the implementation, modernization, and operation of core banking systems — both held to the same security standard.</p>
<p>DF18 is committed to fortifying Indonesia’s digital infrastructure and helping every organization transform its security posture into a robust <strong>Digital Fortress (DF18)</strong>: protected, monitored, and always evolving.</p>
`,
        ),
        toc: false,
      },
    },
    {
      id: 'key-message',
      type: 'statement',
      data: {
        eyebrow: { id: 'Protect. Monitor. Evolve.', en: 'Protect. Monitor. Evolve.' },
        text: {
          id: 'Keamanan siber yang tak pernah diam.',
          en: 'Cybersecurity that never stands still.',
        },
        caption: {
          id: 'Kami terus melindungi, memantau, dan berkembang — karena ancaman pun tidak pernah diam.',
          en: 'We keep protecting, monitoring, and evolving — because threats never stand still either.',
        },
      },
    },
    {
      id: 'vision-mission',
      type: 'visionMission',
      data: {
        visionLabel: { id: 'Visi', en: 'Vision' },
        vision: {
          id: 'Menjadi mitra keamanan siber paling tepercaya di Indonesia, yang memelopori solusi inovatif untuk melindungi masa depan digital setiap organisasi.',
          en: 'To be Indonesia’s most trusted cybersecurity partner, pioneering innovative solutions that safeguard the digital future of every organization.',
        },
        missionLabel: { id: 'Misi', en: 'Mission' },
        missions: [
          {
            id: 'Menghadirkan layanan Managed Detection & Response dan Security Operations Center berkelas dunia yang disesuaikan dengan kebutuhan unik dunia usaha di Indonesia.',
            en: 'Deliver world-class Managed Detection & Response and Security Operations Center services tailored to the unique needs of Indonesian businesses.',
          },
          {
            id: 'Terus berinovasi dan mengintegrasikan teknologi keamanan siber mutakhir agar selalu selangkah lebih maju dari ancaman yang terus bermunculan.',
            en: 'Continuously innovate and integrate advanced cybersecurity technologies to stay ahead of emerging threats.',
          },
          {
            id: 'Memberdayakan organisasi dengan intelijen yang dapat ditindaklanjuti dan panduan strategis untuk memperkuat ketahanan keamanan siber mereka.',
            en: 'Empower organizations with actionable intelligence and strategic guidance to strengthen their cybersecurity resilience.',
          },
          {
            id: 'Menumbuhkan budaya kesadaran keamanan dan pertahanan proaktif di seluruh kerja sama dengan klien.',
            en: 'Foster a culture of security awareness and proactive defense across all client engagements.',
          },
          {
            id: 'Membangun kemitraan jangka panjang yang berlandaskan kepercayaan, keunggulan, dan dampak terukur terhadap postur keamanan siber klien.',
            en: 'Build long-term partnerships grounded in trust, excellence, and measurable impact on clients’ cybersecurity posture.',
          },
        ],
      },
    },
    { id: 'pillars', type: 'pillarGrid', data: home.pillars },
    { id: 'trust', type: 'trust', data: home.trust },
    {
      id: 'contact',
      type: 'cta',
      data: {
        eyebrow: { id: 'Mari berdiskusi', en: "Let's talk" },
        title: {
          id: 'Bangun Digital Fortress Anda bersama DF18.',
          en: 'Build your Digital Fortress with DF18.',
        },
        description: {
          id: 'Ceritakan kebutuhan keamanan siber, energi, atau perbankan inti Anda — tim kami siap membantu memetakan solusi yang tepat.',
          en: 'Tell us about your cyber security, energy, or core banking needs — our team will help map out the right solution.',
        },
        actions: [
          { label: { id: 'Hubungi kami', en: 'Contact us' }, href: '/contact', variant: 'primary' },
          {
            label: { id: 'Jelajahi solusi', en: 'Explore solutions' },
            href: '/solutions',
            variant: 'secondary',
          },
        ],
        showContact: true,
      },
    },
  ],
}
