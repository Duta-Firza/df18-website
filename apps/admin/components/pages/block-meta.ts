import type { BlockType } from '@df18/content/blocks'

/** Indonesian names and one-line descriptions of every block type (editor + "Tambah blok" dialog). */
export const blockMeta: Record<BlockType, { label: string; description: string }> = {
  hero: {
    label: 'Hero beranda',
    description: 'Bagian pembuka beranda dengan komposisi logo animasi dan tombol aksi.',
  },
  pageHero: {
    label: 'Hero halaman',
    description: 'Judul, deskripsi, dan tombol aksi di bagian atas halaman.',
  },
  richText: {
    label: 'Teks panjang',
    description: 'Konten berformat (judul, daftar, tautan) untuk dokumen atau artikel.',
  },
  documentMeta: {
    label: 'Info dokumen',
    description: 'Versi, tanggal, dan lokasi resmi untuk dokumen formal.',
  },
  pillarGrid: {
    label: 'Grid pilar solusi',
    description: 'Tiga pilar beserta layanannya (data dari Pilar & Layanan).',
  },
  featureGrid: {
    label: 'Grid fitur',
    description: 'Daftar ikon, judul, dan deskripsi — opsional dengan panel angka.',
  },
  stats: {
    label: 'Angka kunci',
    description: 'Angka-angka penting; disembunyikan di situs selama kosong.',
  },
  serviceBento: {
    label: 'Layanan unggulan',
    description: 'Pilihan layanan yang ditampilkan dalam grid bento.',
  },
  csirtCallout: {
    label: 'Callout DF18-CSIRT',
    description: 'Ajakan melapor insiden dengan jenis insiden dan kartu kontak.',
  },
  trust: {
    label: 'Sertifikasi & partner',
    description: 'Logo sertifikasi dan partner (data dari koleksi Situs).',
  },
  posture: {
    label: 'Uji keamanan publik',
    description: 'Tautan hasil uji postur keamanan, dikelompokkan per kategori.',
  },
  threatFeed: {
    label: 'Threat feed',
    description: 'Item threat intelligence terbaru dari sumber feed.',
  },
  postList: { label: 'Artikel terbaru', description: 'Daftar artikel newsroom terbaru.' },
  cta: {
    label: 'Ajakan bertindak (CTA)',
    description: 'Panel penutup dengan tombol aksi dan detail kontak.',
  },
  faq: { label: 'FAQ', description: 'Daftar pertanyaan dan jawaban.' },
  steps: {
    label: 'Langkah-langkah',
    description: 'Proses bertahap, masing-masing dengan judul dan deskripsi.',
  },
  statement: {
    label: 'Pernyataan',
    description: 'Satu kalimat utama yang ditonjolkan, mis. tagline atau pesan kunci.',
  },
  visionMission: { label: 'Visi & misi', description: 'Visi perusahaan dan daftar misi.' },
  pgpKey: {
    label: 'Kunci PGP',
    description: 'Kartu kunci publik PGP (materi kunci dari Pengaturan Situs).',
  },
  contactForm: {
    label: 'Formulir kontak',
    description: 'Formulir kontak beserta detail kontak dari Pengaturan Situs.',
  },
  incidentForm: {
    label: 'Formulir laporan insiden',
    description: 'Formulir aduan insiden siber DF18-CSIRT (RFC 2350 §6); laporan masuk sebagai tiket CSIRT.',
  },
}

export const blockLabel = (type: string) => blockMeta[type as BlockType]?.label ?? type

const text = (v: unknown): string => {
  if (typeof v === 'string') return v
  if (v && typeof v === 'object' && 'id' in v) return text((v as { id: unknown }).id)
  return ''
}

/** Plain text from a Tiptap/ProseMirror JSON node. */
function docText(node: unknown, out: string[] = [], max = 160): string[] {
  if (!node || typeof node !== 'object' || out.join(' ').length > max) return out
  const n = node as { text?: unknown; content?: unknown[] }
  if (typeof n.text === 'string') out.push(n.text)
  if (Array.isArray(n.content)) for (const child of n.content) docText(child, out, max)
  return out
}

/** Short one-line summary of a block for its collapsed card. */
export function blockSummary(type: string, data: Record<string, unknown> | undefined): string {
  if (!data) return ''
  const d = data
  const candidates: string[] = []
  if (type === 'hero') candidates.push(`${text(d.titleLead)} ${text(d.titleHighlight)}`.trim())
  if (type === 'richText') {
    const content = d.content as { id?: unknown } | undefined
    candidates.push(docText(content?.id).join(' '))
  }
  if (type === 'visionMission') candidates.push(text(d.vision))
  candidates.push(text(d.title), text(d.text), text(d.eyebrow), text(d.description))
  if (Array.isArray(d.items)) candidates.push(`${d.items.length} item`)
  const found = candidates.map((c) => c.replace(/\s+/g, ' ').trim()).find(Boolean) ?? ''
  return found.length > 120 ? `${found.slice(0, 117)}…` : found
}

/** A block id that is not used yet on the page (e.g. `faq-3`). */
export function uniqueBlockId(type: string, taken: Iterable<string>): string {
  const used = new Set(taken)
  const base = type.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)
  if (!used.has(base)) return base
  for (let i = 2; ; i++) if (!used.has(`${base}-${i}`)) return `${base}-${i}`
}
