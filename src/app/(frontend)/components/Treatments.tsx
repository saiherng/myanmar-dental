import type { TreatmentsBlockData } from '@/lib/blockTypes'

export default function Treatments({ treatments }: { treatments: TreatmentsBlockData }) {
  return (
    <section id="treatments" className="pad">
      <div className="trt">
        <h2>{treatments.heading}</h2>
        <ol>
          {treatments.items?.map((t, i) => (
            <li key={i}>
              <h3>{t.title}</h3>
              <p>{t.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
