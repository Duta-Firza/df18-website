import type { Permission } from '@df18/auth/permissions'

export type NavItem = { href: string; label: string; icon: string; permission?: Permission }
export type NavGroup = { label: string; items: NavItem[] }

export const navigation: NavGroup[] = [
  { label: '', items: [{ href: '/', label: 'Dashboard', icon: 'layout-dashboard' }] },
  {
    label: 'Konten',
    items: [
      { href: '/pages', label: 'Halaman', icon: 'file-text', permission: { content: ['read'] } },
      { href: '/solutions', label: 'Pilar & Layanan', icon: 'layers', permission: { content: ['read'] } },
      { href: '/posts', label: 'Artikel', icon: 'newspaper', permission: { content: ['read'] } },
      { href: '/media', label: 'Media', icon: 'image', permission: { media: ['read'] } },
    ],
  },
  {
    label: 'Situs',
    items: [
      { href: '/collections/partners', label: 'Partner', icon: 'handshake', permission: { settings: ['read'] } },
      { href: '/collections/certifications', label: 'Sertifikasi', icon: 'badge-check', permission: { settings: ['read'] } },
      { href: '/collections/posture', label: 'Uji Keamanan Publik', icon: 'shield-check', permission: { settings: ['read'] } },
      { href: '/collections/feeds', label: 'Sumber Threat Feed', icon: 'rss', permission: { settings: ['read'] } },
      { href: '/settings', label: 'Pengaturan Situs', icon: 'settings', permission: { settings: ['read'] } },
    ],
  },
  {
    label: 'Support',
    items: [
      { href: '/tickets', label: 'Tiket', icon: 'life-buoy', permission: { ticket: ['read'] } },
      { href: '/tickets/reports', label: 'Laporan', icon: 'chart-column', permission: { ticket: ['read'] } },
      { href: '/tickets/categories', label: 'Kategori Tiket', icon: 'folder-tree', permission: { ticket: ['manage'] } },
      { href: '/tickets/canned', label: 'Template Balasan', icon: 'message-square-text', permission: { ticket: ['manage'] } },
      { href: '/tickets/settings', label: 'Pengaturan SLA', icon: 'timer', permission: { ticket: ['manage'] } },
    ],
  },
  {
    label: 'Analitik',
    items: [
      { href: '/analytics', label: 'Statistik Pengunjung', icon: 'chart-line', permission: { analytics: ['read'] } },
      { href: '/analytics/settings', label: 'Pengaturan Analitik', icon: 'sliders-horizontal', permission: { settings: ['write'] } },
    ],
  },
  {
    label: 'Inbox',
    items: [{ href: '/inbox', label: 'Pesan Masuk', icon: 'inbox', permission: { inbox: ['read'] } }],
  },
  {
    label: 'Sistem',
    items: [
      { href: '/users', label: 'Pengguna', icon: 'users', permission: { user: ['list'] } },
      { href: '/audit', label: 'Audit Log', icon: 'scroll-text', permission: { audit: ['read'] } },
    ],
  },
]
