import React from 'react'
import Script from 'next/script'
import './site.css'

export const metadata = {
  title: 'Myanmar Dental',
  description:
    'ShweDenti, a dental company in Yangon with a dental lab, clinics and equipment trading.',
}

export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props

  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600&family=Caveat:wght@500;600&display=swap"
          rel="stylesheet"
        />
        <Script
          src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"
          strategy="beforeInteractive"
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
