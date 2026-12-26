import type { Clinic } from '@/payload-types'
import type { ClinicsBlockData } from '@/lib/blockTypes'
import ClinicPhotoGallery from './ClinicPhotoGallery'

function telHref(displayNumber: string) {
  const digits = displayNumber.replace(/ /g, '').slice(1)
  return `tel:+95${digits}`
}

export default function ClinicsSection({
  clinics,
  section,
}: {
  clinics: Clinic[]
  section: ClinicsBlockData
}) {
  const townships = new Map<string, Clinic[]>()
  for (const c of clinics) {
    const list = townships.get(c.township) ?? []
    list.push(c)
    townships.set(c.township, list)
  }

  return (
    <section id="clinics" className="pad">
      <h2>{section.heading}</h2>
      <div id="list">
        {[...townships.entries()].map(([township, list]) => (
          <div className="town" key={township}>
            <h3>{township}</h3>
            <ul>
              {list.map((c) => (
                <li key={c.id}>
                  <h4>{c.name}</h4>
                  <p>{c.address}</p>
                  <div className="tel-list">
                    {c.phones?.map((ph, i) => (
                      <a key={i} href={telHref(ph.number)}>
                        {ph.number}
                      </a>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <h3 className="gal-t">{section.galleryHeading}</h3>
      <ClinicPhotoGallery gallery={section.gallery ?? []} />
    </section>
  )
}
