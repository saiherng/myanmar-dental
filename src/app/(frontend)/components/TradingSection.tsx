import type { Equipment, Material } from '@/payload-types'
import type { TradingCatalogBlockData } from '@/lib/blockTypes'
import TradingCatalog, { type CatalogGroup } from './TradingCatalog'

function populated<T>(arr: (number | T)[] | null | undefined): T[] {
  return (arr ?? []).filter((item): item is T => typeof item === 'object' && item !== null)
}

// Fallback when an admin hasn't curated categories for this block: group the
// whole collection by each item's own category field.
function groupByOwnCategory(items: (Equipment | Material)[]): CatalogGroup[] {
  const order: string[] = []
  const byLabel = new Map<string, (Equipment | Material)[]>()
  for (const item of items) {
    if (!byLabel.has(item.group)) {
      byLabel.set(item.group, [])
      order.push(item.group)
    }
    byLabel.get(item.group)!.push(item)
  }
  return order.map((label) => ({ label, items: byLabel.get(label)! }))
}

export default function TradingSection({
  equipment,
  materials,
  section,
}: {
  equipment: Equipment[]
  materials: Material[]
  section: TradingCatalogBlockData
}) {
  const equipmentCategories = section.equipmentCategories ?? []
  const materialsCategories = section.materialsCategories ?? []

  const equipmentGroups: CatalogGroup[] =
    equipmentCategories.length > 0
      ? equipmentCategories.map((c) => ({ label: c.label, items: populated<Equipment>(c.items) }))
      : groupByOwnCategory(equipment)

  const materialsGroups: CatalogGroup[] =
    materialsCategories.length > 0
      ? materialsCategories.map((c) => ({ label: c.label, items: populated<Material>(c.items) }))
      : groupByOwnCategory(materials)

  const hasEquipment = equipmentGroups.some((g) => g.items.length > 0)
  const hasMaterials = materialsGroups.some((g) => g.items.length > 0)

  return (
    <section id="trading" className="trade pad">
      <div className="kit-top">
        <h2>{section.heading}</h2>
        <p>{section.body}</p>
        {hasEquipment && hasMaterials && (
          <nav className="kit-jump" aria-label="Catalog sections">
            <a href="#equipment">Equipment</a>
            <a href="#materials">Materials</a>
          </nav>
        )}
      </div>

      {hasEquipment && (
        <div className="kit-section" id="equipment">
          <div className="kit-section-head">
            <span className="kit-section-num">01</span>
            <div>
              <h2>{section.equipmentHeading}</h2>
              {section.equipmentIntro && <p>{section.equipmentIntro}</p>}
            </div>
          </div>
          <TradingCatalog groups={equipmentGroups} idPrefix="eq" />
        </div>
      )}

      {hasMaterials && (
        <div className="kit-section" id="materials">
          <div className="kit-section-head">
            <span className="kit-section-num">{hasEquipment ? '02' : '01'}</span>
            <div>
              <h2>{section.materialsHeading}</h2>
              {section.materialsIntro && <p>{section.materialsIntro}</p>}
            </div>
          </div>
          <TradingCatalog groups={materialsGroups} idPrefix="mt" />
        </div>
      )}
    </section>
  )
}
