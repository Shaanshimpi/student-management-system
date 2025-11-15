import path from 'path'
import type { CollectionConfig } from 'payload'

export const Media: CollectionConfig = {
  slug: 'media',
  admin: {
    description: 'Centralized asset library for logos, images, and downloadable resources.',
    useAsTitle: 'filename',
    group: 'Assets',
  },
  upload: {
    staticDir: path.resolve(process.cwd(), 'storage', 'media'),
    imageSizes: [
      {
        name: 'thumbnail',
        width: 300,
        height: 300,
        position: 'centre',
      },
    ],
    adminThumbnail: 'thumbnail',
    mimeTypes: ['image/*', 'application/pdf'],
  },
  access: {
    read: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      localized: true,
      admin: {
        description: 'Describe the asset for accessibility and search.',
        width: '60%',
      },
    },
  ],
}

