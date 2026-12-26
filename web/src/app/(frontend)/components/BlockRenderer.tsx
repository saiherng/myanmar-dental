import type { Page } from '@/payload-types'
import type { PageData } from '@/lib/getSiteData'
import Hero from './Hero'
import ScannerSection from './ScannerSection'
import LabCrownSection from './LabCrownSection'
import ProductTiles from './ProductTiles'
import Treatments from './Treatments'
import ClinicsSection from './ClinicsSection'
import TradingSection from './TradingSection'
import LabOrderSection from './LabOrderSection'
import AboutSection from './AboutSection'

export default function BlockRenderer({ layout, data }: { layout: Page['layout']; data: PageData }) {
  return (
    <>
      {layout?.map((block) => {
        switch (block.blockType) {
          case 'hero':
            return <Hero key={block.id} hero={block} />
          case 'scanner':
            return <ScannerSection key={block.id} scanner={block} />
          case 'labCrown':
            return <LabCrownSection key={block.id} labSection={block} />
          case 'productTiles':
            return <ProductTiles key={block.id} products={data.products} range={block} />
          case 'treatments':
            return <Treatments key={block.id} treatments={block} />
          case 'clinics':
            return <ClinicsSection key={block.id} clinics={data.clinics} section={block} />
          case 'tradingCatalog':
            return (
              <TradingSection key={block.id} equipment={data.equipment} materials={data.materials} section={block} />
            )
          case 'labOrderForm':
            return <LabOrderSection key={block.id} orderCatalog={data.orderCatalog} />
          case 'about':
            return <AboutSection key={block.id} about={block} clinics={data.clinics} />
          default:
            return null
        }
      })}
    </>
  )
}
