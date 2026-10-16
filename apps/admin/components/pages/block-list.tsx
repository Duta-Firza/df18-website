'use client'

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { cn } from '@df18/ui/lib/cn'
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  CircleAlert,
  Copy,
  GripVertical,
  Trash2,
} from 'lucide-react'
import type { JsonSchema } from '@/components/form/json-schema'
import { SchemaForm, type FormContext } from '@/components/form/schema-form'
import { blockLabel, blockSummary } from './block-meta'

export type BlockValue = { id: string; type: string; data: Record<string, unknown> }
/** A block plus a client-only key that stays stable while the block is reordered or its id edited. */
export type BlockItem = { key: string; block: BlockValue }

const btn =
  'inline-flex size-8 items-center justify-center rounded-md text-subtle transition-colors hover:bg-surface-2 hover:text-fg disabled:pointer-events-none disabled:opacity-30'

/** Sortable list of page blocks: drag handle + up/down, collapsible cards, SchemaForm per block type. */
export function BlockList({
  items,
  onItemsChange,
  open,
  onToggle,
  schemas,
  services,
  errors,
  editable,
  formKey,
  onDuplicate,
}: {
  items: BlockItem[]
  onItemsChange: (items: BlockItem[]) => void
  open: Set<string>
  onToggle: (key: string) => void
  schemas: Record<string, JsonSchema>
  services: FormContext['services']
  /** Errors per block key; `''` holds a block-level message, other keys are paths inside `data`. */
  errors: Record<string, Record<string, string>>
  editable: boolean
  /** Changes when the content is replaced from outside (restore/discard), to remount rich-text editors. */
  formKey: number
  onDuplicate: (index: number) => void
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const position = (key: string | number) => items.findIndex((i) => i.key === key) + 1
  const name = (key: string | number) =>
    blockLabel(items.find((i) => i.key === key)?.block.type ?? '')
  const announcements: Announcements = {
    onDragStart: ({ active }) =>
      `Memindahkan blok ${name(active.id)} di posisi ${position(active.id)}.`,
    onDragOver: ({ active, over }) =>
      over ? `Blok ${name(active.id)} ke posisi ${position(over.id)}.` : undefined,
    onDragEnd: ({ active, over }) =>
      over ? `Blok ${name(active.id)} dipindahkan ke posisi ${position(over.id)}.` : undefined,
    onDragCancel: ({ active }) => `Batal memindahkan blok ${name(active.id)}.`,
  }

  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length) return
    onItemsChange(arrayMove(items, from, to))
  }
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    move(
      items.findIndex((i) => i.key === active.id),
      items.findIndex((i) => i.key === over.id),
    )
  }

  return (
    <DndContext
      id="page-blocks"
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={onDragEnd}
      accessibility={{
        announcements,
        screenReaderInstructions: {
          draggable:
            'Tekan spasi atau Enter untuk mengangkat blok, gunakan panah atas/bawah untuk memindahkan, lalu spasi atau Enter untuk meletakkan. Esc untuk batal.',
        },
      }}
    >
      <SortableContext items={items.map((i) => i.key)} strategy={verticalListSortingStrategy}>
        <ol className="flex flex-col gap-3">
          {items.map((item, index) => (
            <SortableBlock
              key={item.key}
              item={item}
              index={index}
              count={items.length}
              open={open.has(item.key)}
              onToggle={() => onToggle(item.key)}
              schema={schemas[item.block.type]}
              services={services}
              errors={errors[item.key]}
              editable={editable}
              formKey={formKey}
              onChange={(block) =>
                onItemsChange(items.map((i) => (i.key === item.key ? { ...i, block } : i)))
              }
              onMove={(to) => move(index, to)}
              onDuplicate={() => onDuplicate(index)}
              onRemove={() => onItemsChange(items.filter((i) => i.key !== item.key))}
            />
          ))}
        </ol>
      </SortableContext>
    </DndContext>
  )
}

function SortableBlock({
  item,
  index,
  count,
  open,
  onToggle,
  schema,
  services,
  errors,
  editable,
  formKey,
  onChange,
  onMove,
  onDuplicate,
  onRemove,
}: {
  item: BlockItem
  index: number
  count: number
  open: boolean
  onToggle: () => void
  schema: JsonSchema | undefined
  services: FormContext['services']
  errors: Record<string, string> | undefined
  editable: boolean
  formKey: number
  onChange: (block: BlockValue) => void
  onMove: (to: number) => void
  onDuplicate: () => void
  onRemove: () => void
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: item.key,
    disabled: !editable,
  })
  const { block } = item
  const label = blockLabel(block.type)
  const summary = blockSummary(block.type, block.data)
  const errorCount = errors ? Object.keys(errors).length : 0
  const bodyId = `block-body-${item.key}`

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        'rounded-2xl border bg-surface',
        errorCount ? 'border-danger/60' : 'border-line',
        isDragging && 'relative z-10 shadow-2xl ring-1 ring-primary/50',
      )}
      data-block-id={block.id}
    >
      <div className="flex items-center gap-1 px-2 py-2 sm:px-3">
        {editable ? (
          <button
            type="button"
            ref={setActivatorNodeRef}
            {...attributes}
            {...listeners}
            className={cn(btn, 'cursor-grab touch-none active:cursor-grabbing')}
            aria-label={`Seret untuk memindahkan blok ${label}`}
          >
            <GripVertical className="size-4" aria-hidden />
          </button>
        ) : null}
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={bodyId}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-lg px-1 py-1 text-left"
        >
          <ChevronDown
            className={cn('size-4 shrink-0 text-subtle transition-transform', open && 'rotate-180')}
            aria-hidden
          />
          <span className="font-mono text-xs text-subtle">
            {String(index + 1).padStart(2, '0')}
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="flex items-center gap-2 text-sm font-semibold text-fg">
              {label}
              {errorCount ? (
                <span className="inline-flex items-center gap-1 text-xs font-normal text-danger">
                  <CircleAlert className="size-3.5" aria-hidden /> {errorCount} kesalahan
                </span>
              ) : null}
            </span>
            <span className="truncate text-xs text-muted">
              {summary || <span className="font-mono">#{block.id}</span>}
            </span>
          </span>
        </button>
        {editable ? (
          <div className="flex shrink-0 items-center">
            <button
              type="button"
              className={btn}
              onClick={() => onMove(index - 1)}
              disabled={index === 0}
              aria-label={`Naikkan blok ${label}`}
            >
              <ArrowUp className="size-4" aria-hidden />
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => onMove(index + 1)}
              disabled={index === count - 1}
              aria-label={`Turunkan blok ${label}`}
            >
              <ArrowDown className="size-4" aria-hidden />
            </button>
            <button
              type="button"
              className={btn}
              onClick={onDuplicate}
              aria-label={`Duplikat blok ${label}`}
            >
              <Copy className="size-4" aria-hidden />
            </button>
            <button
              type="button"
              className={cn(btn, 'hover:text-danger')}
              onClick={() =>
                window.confirm(
                  `Hapus blok "${label}"? Perubahan baru permanen setelah draf disimpan.`,
                ) && onRemove()
              }
              aria-label={`Hapus blok ${label}`}
            >
              <Trash2 className="size-4" aria-hidden />
            </button>
          </div>
        ) : null}
      </div>
      {open ? (
        <div id={bodyId} className="border-t border-line p-4 sm:p-5">
          {errors?.[''] ? (
            <p className="mb-4 rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
              {errors['']}
            </p>
          ) : null}
          <p className="mb-4 font-mono text-[11px] text-subtle">
            {block.type} · #{block.id}
          </p>
          {schema ? (
            <fieldset disabled={!editable} className="contents">
              <SchemaForm
                key={formKey}
                schema={schema}
                value={block.data}
                onChange={(data) => onChange({ ...block, data })}
                context={{ services, errors }}
              />
            </fieldset>
          ) : (
            <p className="text-sm text-danger">
              Tipe blok “{block.type}” tidak dikenal. Hapus blok ini atau pulihkan versi lain.
            </p>
          )}
        </div>
      ) : null}
    </li>
  )
}
