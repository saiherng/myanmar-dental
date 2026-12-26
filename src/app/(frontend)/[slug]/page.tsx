import { notFound } from 'next/navigation'
import { getPageData, getPageBySlug } from '@/lib/getSiteData'
import Header from '../components/Header'
import Footer from '../components/Footer'
import BlockRenderer from '../components/BlockRenderer'
import ScrollMotionEngine from '../components/ScrollMotionEngine'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const page = slug === 'home' ? null : await getPageBySlug(slug)
  return {
    title: page ? `${page.title} — Myanmar Dental` : 'Myanmar Dental',
  }
}

export default async function SlugPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  // "home" is served at / (see ../page.tsx); it has no second route at /home.
  if (slug === 'home') notFound()

  const [data, page] = await Promise.all([getPageData(), getPageBySlug(slug)])
  if (!page) notFound()

  return (
    <>
      <Header header={data.header} />
      <BlockRenderer layout={page.layout} data={data} />
      <Footer footer={data.footer} hideContactForm={slug === 'trading'} />
      <ScrollMotionEngine />
    </>
  )
}
