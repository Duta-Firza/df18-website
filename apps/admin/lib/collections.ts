import type { Permission } from '@df18/auth/permissions'
import type { CollectionName } from '@df18/db/admin'

/** Admin metadata for the generic collection screens. */
export const collectionMeta: Record<
  CollectionName,
  {
    title: string
    singular: string
    description: string
    read: Permission
    write: Permission
    del: Permission
    columns: { key: string; label: string }[]
  }
> = {
  pillars: {
    title: 'Pilar',
    singular: 'pilar',
    description: 'Tiga pilar bisnis DF18. Urutan dan isi tampil di beranda, menu, dan halaman pilar.',
    read: { content: ['read'] },
    write: { content: ['write'] },
    del: { content: ['delete'] },
    columns: [{ key: 'name', label: 'Nama' }, { key: 'key', label: 'Kunci' }, { key: 'order', label: 'Urutan' }],
  },
  services: {
    title: 'Layanan',
    singular: 'layanan',
    description: 'Layanan di setiap pilar. Slug menjadi URL /solutions/<pilar>/<slug>.',
    read: { content: ['read'] },
    write: { content: ['write'] },
    del: { content: ['delete'] },
    columns: [{ key: 'name', label: 'Nama' }, { key: 'pillar', label: 'Pilar' }, { key: 'slug', label: 'Slug' }, { key: 'order', label: 'Urutan' }],
  },
  partners: {
    title: 'Partner',
    singular: 'partner',
    description: 'Logo mitra teknologi yang tampil di bagian sertifikasi & kemitraan.',
    read: { settings: ['read'] },
    write: { settings: ['write'] },
    del: { settings: ['write'] },
    columns: [{ key: 'name', label: 'Nama' }, { key: 'order', label: 'Urutan' }, { key: 'active', label: 'Status' }],
  },
  certifications: {
    title: 'Sertifikasi',
    singular: 'sertifikasi',
    description: 'Sertifikasi perusahaan, tim, dan kemitraan.',
    read: { settings: ['read'] },
    write: { settings: ['write'] },
    del: { settings: ['write'] },
    columns: [{ key: 'name', label: 'Nama' }, { key: 'kind', label: 'Jenis' }, { key: 'order', label: 'Urutan' }, { key: 'active', label: 'Status' }],
  },
  posture: {
    title: 'Uji Keamanan Publik',
    singular: 'tautan uji',
    description: 'Tautan ke layanan independen yang menguji keamanan dan performa situs ini.',
    read: { settings: ['read'] },
    write: { settings: ['write'] },
    del: { settings: ['write'] },
    columns: [{ key: 'name', label: 'Nama' }, { key: 'group', label: 'Grup' }, { key: 'order', label: 'Urutan' }, { key: 'active', label: 'Status' }],
  },
  feeds: {
    title: 'Sumber Threat Feed',
    singular: 'sumber feed',
    description: 'Feed RSS/Atom yang dikumpulkan untuk halaman Threat Intel dan Threat Feed CSIRT.',
    read: { settings: ['read'] },
    write: { settings: ['write'] },
    del: { settings: ['write'] },
    columns: [{ key: 'name', label: 'Nama' }, { key: 'category', label: 'Kategori' }, { key: 'lastStatus', label: 'Status terakhir' }, { key: 'active', label: 'Aktif' }],
  },
}

export const isCollection = (name: string): name is CollectionName => name in collectionMeta
