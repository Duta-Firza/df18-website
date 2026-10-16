import type { AnyExtension } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'

/**
 * Tiptap extensions shared by the admin editor, the seed HTML converter and the public renderer,
 * so stored documents always round-trip through the same schema.
 */
export const richTextExtensions: AnyExtension[] = [
  StarterKit.configure({
    heading: { levels: [2, 3, 4] },
    link: {
      openOnClick: false,
      // mailto:/tel: are allowed by default; registering them as custom linkify protocols only
      // re-initialises linkify (and warns) when two editors (ID + EN) mount together.
      autolink: true,
      HTMLAttributes: { rel: 'noopener noreferrer', target: null },
    },
    underline: false,
  }),
]
