/**
 * Initial support categories (Phase 4 plan) and canned responses. Agents are assigned per category in
 * the admin; until then new tickets notify Settings → Notifikasi.
 */
export const ticketCategories = [
  {
    key: 'general',
    name: { id: 'Pertanyaan Umum', en: 'General Inquiry' },
    description: {
      id: 'Pertanyaan seputar layanan, kerja sama, atau informasi umum DF18.',
      en: 'Questions about DF18 services, partnerships, or general information.',
    },
    visibility: 'public',
    calendar: 'business',
    defaultPriority: 'medium',
  },
  {
    key: 'cyber-security',
    name: { id: 'Dukungan Cyber Security (MDR/SOC)', en: 'Cyber Security Support (MDR/SOC)' },
    description: {
      id: 'Dukungan untuk pelanggan layanan MDR, SOC, dan layanan keamanan terkelola lainnya.',
      en: 'Support for MDR, SOC, and other managed security service customers.',
    },
    visibility: 'public',
    calendar: '24x7',
    defaultPriority: 'high',
  },
  {
    key: 'va-pentest',
    name: { id: 'Permintaan VA/Pentest', en: 'VA/Pentest Request' },
    description: {
      id: 'Permintaan vulnerability assessment atau penetration testing, termasuk retest.',
      en: 'Vulnerability assessment or penetration testing requests, including retests.',
    },
    visibility: 'public',
    calendar: 'business',
    defaultPriority: 'medium',
  },
  {
    key: 'digital-power',
    name: { id: 'Dukungan Digital Power (PLTS & kelistrikan)', en: 'Digital Power Support (solar PV & electrical)' },
    description: {
      id: 'Instalasi, pemeliharaan, dan gangguan sistem PLTS, penyimpanan energi, serta kelistrikan.',
      en: 'Installation, maintenance, and faults of solar PV, energy storage, and electrical systems.',
    },
    visibility: 'public',
    calendar: 'business',
    defaultPriority: 'medium',
  },
  {
    key: 'core-banking',
    name: { id: 'Dukungan Core Banking', en: 'Core Banking Support' },
    description: {
      id: 'Dukungan implementasi dan operasional sistem core banking. Untuk sistem produksi yang mati, pilih prioritas Tinggi.',
      en: 'Core banking implementation and operations support. For a production outage, choose High priority.',
    },
    visibility: 'public',
    calendar: 'business',
    defaultPriority: 'medium',
  },
  {
    key: 'csirt-incident',
    name: { id: 'Laporan Insiden Siber (CSIRT)', en: 'Cyber Incident Report (CSIRT)' },
    description: {
      id: 'Laporan insiden siber untuk DF18-CSIRT. Hanya dapat diakses tim CSIRT.',
      en: 'Cyber incident reports for DF18-CSIRT. Visible to the CSIRT team only.',
    },
    visibility: 'restricted',
    calendar: '24x7',
    defaultPriority: 'high',
    notifyEmails: ['sirt@csirt.df18.co.id'],
  },
  {
    key: 'billing',
    name: { id: 'Administrasi & Penagihan', en: 'Administration & Billing' },
    description: {
      id: 'Penawaran, faktur, kontrak, dan administrasi lainnya.',
      en: 'Quotations, invoices, contracts, and other administration.',
    },
    visibility: 'public',
    calendar: 'business',
    defaultPriority: 'low',
  },
] as const

export const cannedResponses = [
  {
    title: 'Konfirmasi tiket diterima',
    body: {
      id: 'Halo,\n\nterima kasih telah menghubungi Support DF18. Tiket Anda sudah kami terima dan sedang kami tinjau. Kami akan mengabari perkembangannya secepatnya.\n\nSalam,\nTim DF18',
      en: 'Hello,\n\nthank you for contacting DF18 Support. We have received your ticket and are reviewing it. We will update you as soon as possible.\n\nBest regards,\nDF18 Team',
    },
  },
  {
    title: 'Minta informasi tambahan',
    body: {
      id: 'Halo,\n\nagar kami dapat membantu lebih cepat, mohon lengkapi informasi berikut:\n- Waktu kejadian (beserta zona waktu)\n- Sistem atau perangkat yang terdampak\n- Langkah yang sudah dicoba\n- Tangkapan layar atau log terkait (dapat dilampirkan pada tiket ini)\n\nTerima kasih.',
      en: 'Hello,\n\nto help you faster, please provide the following:\n- When it happened (with time zone)\n- Affected systems or devices\n- Steps already taken\n- Related screenshots or logs (you can attach them to this ticket)\n\nThank you.',
    },
  },
  {
    title: 'Eskalasi ke tim spesialis',
    body: {
      id: 'Halo,\n\nkasus Anda telah kami eskalasikan ke tim spesialis terkait. Kami akan mengabari Anda setelah ada pembaruan.\n\nSalam,\nTim DF18',
      en: 'Hello,\n\nwe have escalated your case to the relevant specialist team. We will update you as soon as there is progress.\n\nBest regards,\nDF18 Team',
    },
  },
  {
    title: 'Konfirmasi selesai',
    body: {
      id: 'Halo,\n\nkami menandai tiket ini selesai. Jika kendala masih terjadi, cukup balas tiket ini dan tim kami akan menindaklanjutinya. Tiket akan ditutup otomatis dalam 7 hari bila tidak ada balasan.\n\nTerima kasih telah menggunakan layanan DF18.',
      en: 'Hello,\n\nwe have marked this ticket as resolved. If the issue persists, simply reply to this ticket and our team will follow up. The ticket closes automatically after 7 days without a reply.\n\nThank you for choosing DF18.',
    },
  },
] as const
