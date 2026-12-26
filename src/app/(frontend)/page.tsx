import { notFound } from 'next/navigation'
import { getPageData, getPageBySlug } from '@/lib/getSiteData'
import Header from './components/Header'
import Footer from './components/Footer'
import BlockRenderer from './components/BlockRenderer'
import ScrollMotionEngine from './components/ScrollMotionEngine'

export default async function HomePage() {
  const [data, page] = await Promise.all([getPageData(), getPageBySlug('home')])
  if (!page) notFound()

  return (
    <>
      <Header header={data.header} />
      <BlockRenderer layout={page.layout} data={data} />
      <Footer footer={data.footer} />
      <ScrollMotionEngine />
    </>
  )
}
