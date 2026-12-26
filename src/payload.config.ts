import { postgresAdapter } from '@payloadcms/db-postgres'
import { resendAdapter } from '@payloadcms/email-resend'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Clinics } from './collections/Clinics'
import { Products } from './collections/Products'
import { Equipment } from './collections/Equipment'
import { Materials } from './collections/Materials'
import { OrderCatalog } from './collections/OrderCatalog'
import { LabOrders } from './collections/LabOrders'
import { ContactMessages } from './collections/ContactMessages'
import { Header } from './globals/Header'
import { Footer } from './globals/Footer'
import { Notifications } from './globals/Notifications'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [
    Users,
    Media,
    Pages,
    Clinics,
    Products,
    Equipment,
    Materials,
    OrderCatalog,
    LabOrders,
    ContactMessages,
  ],
  globals: [Header, Footer, Notifications],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI || '',
    },
  }),
  email: resendAdapter({
    apiKey: process.env.RESEND_API_KEY || '',
    defaultFromAddress: process.env.RESEND_FROM_ADDRESS || '',
    defaultFromName: process.env.RESEND_FROM_NAME || 'Shwe Denti Lab',
  }),
  sharp,
  plugins: [
    vercelBlobStorage({
      collections: { media: true },
      token: process.env.BLOB_READ_WRITE_TOKEN,
    }),
  ],
})
