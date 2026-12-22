import {
  BlocksFeature,
  FixedToolbarFeature,
  HeadingFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { contentBlocks } from '@/blocks'

/** H1 dipakai judul artikel, jadi isi dimulai dari H2 agar urutan heading tetap benar. */
export const articleEditor = lexicalEditor({
  features: ({ defaultFeatures }) => [
    ...defaultFeatures.filter((f) => !['heading', 'superscript', 'subscript'].includes(f.key)),
    HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
    BlocksFeature({ blocks: contentBlocks }),
    FixedToolbarFeature(),
  ],
})
