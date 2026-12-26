import type { Page } from '@/payload-types'

type Blocks = NonNullable<Page['layout']>

export type HeroBlockData = Extract<Blocks[number], { blockType: 'hero' }>
export type ScannerBlockData = Extract<Blocks[number], { blockType: 'scanner' }>
export type LabCrownBlockData = Extract<Blocks[number], { blockType: 'labCrown' }>
export type ProductTilesBlockData = Extract<Blocks[number], { blockType: 'productTiles' }>
export type TreatmentsBlockData = Extract<Blocks[number], { blockType: 'treatments' }>
export type ClinicsBlockData = Extract<Blocks[number], { blockType: 'clinics' }>
export type ClinicGalleryItem = NonNullable<ClinicsBlockData['gallery']>[number]
export type TradingCatalogBlockData = Extract<Blocks[number], { blockType: 'tradingCatalog' }>
export type AboutBlockData = Extract<Blocks[number], { blockType: 'about' }>
