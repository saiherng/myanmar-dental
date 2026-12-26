import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
  },
  auth: {
    // Lock an account out for 10 minutes after 5 failed logins in a row, so
    // the admin login can't be brute-forced.
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
  },
  fields: [
    // Email added by default
    // Add more fields as needed
  ],
}
