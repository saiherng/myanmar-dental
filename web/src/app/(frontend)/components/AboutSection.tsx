import type { Clinic, Media } from '@/payload-types'
import type { AboutBlockData } from '@/lib/blockTypes'
import AboutScrollEngine from './AboutScrollEngine'

function mediaUrl(m: Media | number | null | undefined) {
  return typeof m === 'object' && m?.url ? m.url : ''
}

function mediaAlt(m: Media | number | null | undefined) {
  return typeof m === 'object' && m?.alt ? m.alt : ''
}

// Splits text into words for a word-by-word scroll reveal; each word keeps
// its own index as --n so the CSS can stagger (the heading) or fill them in
// one by one (the aim statement). The heading also wraps each word in its
// own overflow-hidden span, so it can rise in from below on page load.
function Words({ text, wrapEach }: { text: string; wrapEach?: boolean }) {
  const words = (text || '').split(' ').filter(Boolean)
  const nodes: React.ReactNode[] = []
  words.forEach((w, i) => {
    const word = (
      <i key={`i${i}`} style={{ '--n': i } as React.CSSProperties}>
        {w}
      </i>
    )
    nodes.push(wrapEach ? <span key={`s${i}`}>{word}</span> : word)
    if (i < words.length - 1) nodes.push(' ')
  })
  return <>{nodes}</>
}

const DIGIT_STRIP = '0\n1\n2\n3\n4\n5\n6\n7\n8\n9'

// The five commitments always get these five icons, in this order.
const COMMIT_ICONS = [
  <svg aria-hidden="true" viewBox="0 0 100 100" key="shield">
    <path
      d="M50 8C38 18 25 21 14 21v26c0 23 15 37 36 45 21-8 36-22 36-45V21C75 21 62 18 50 8z"
      pathLength="1"
    />
    <path d="M50 32c-9 11-14 18-14 25a14 14 0 0 0 28 0c0-7-5-14-14-25z" pathLength="1" />
  </svg>,
  <svg aria-hidden="true" viewBox="0 0 100 100" key="scan">
    <path
      d="M50 34c-7-5-20-4-21 8-1 9 4 13 5 23 1 7 3 12 7 12 5 0 4-14 9-14s4 14 9 14c4 0 6-5 7-12 1-10 6-14 5-23-1-12-14-13-21-8z"
      pathLength="1"
    />
    <path d="M10 28V10h18" pathLength="1" />
    <path d="M72 10h18v18" pathLength="1" />
    <path d="M90 72v18H72" pathLength="1" />
    <path d="M28 90H10V72" pathLength="1" />
  </svg>,
  <svg aria-hidden="true" viewBox="0 0 100 100" key="layers">
    <path d="M50 12l38 18-38 18-38-18z" pathLength="1" />
    <path d="M12 50l38 18 38-18" pathLength="1" />
    <path d="M12 70l38 18 38-18" pathLength="1" />
  </svg>,
  <svg aria-hidden="true" viewBox="0 0 100 100" key="heart">
    <path
      d="M50 88C22 68 8 52 8 34 8 20 18 12 29 12c9 0 17 5 21 14 4-9 12-14 21-14 11 0 21 8 21 22 0 18-14 34-42 54z"
      pathLength="1"
    />
    <path d="M20 48h16l7-14 12 28 8-14h17" pathLength="1" />
  </svg>,
  <svg aria-hidden="true" viewBox="0 0 100 100" key="calendar">
    <path d="M20 20h60a8 8 0 0 1 8 8v52a8 8 0 0 1-8 8H20a8 8 0 0 1-8-8V28a8 8 0 0 1 8-8z" pathLength="1" />
    <path d="M12 40h76" pathLength="1" />
    <path d="M32 10v18" pathLength="1" />
    <path d="M68 10v18" pathLength="1" />
    <path d="M36 63l10 10 19-20" pathLength="1" />
  </svg>,
]

function ClinicDirectoryList({ clinics }: { clinics: Clinic[] }) {
  const sorted = [...clinics].sort(
    (a, b) => a.township.localeCompare(b.township) || (a.order ?? 0) - (b.order ?? 0),
  )
  return (
    <ul>
      {sorted.map((c) => (
        <li key={c.id}>
          <b>{c.name}</b>
          <span>{c.township}</span>
        </li>
      ))}
    </ul>
  )
}

export default function AboutSection({ about, clinics }: { about: AboutBlockData; clinics: Clinic[] }) {
  const milestones = about.milestones ?? []
  const commitments = about.commitments ?? []
  const years = milestones.map((m) => m.year)

  return (
    <main aria-label="About us" id="about-us">
      <div className="ab-top">
        <div className="ab-say">
          <h1>
            <Words text={about.heading ?? ''} wrapEach />
          </h1>
          <p>{about.intro}</p>
        </div>
        {about.photo && (
          <div className="ab-photo">
            <img src={mediaUrl(about.photo)} alt={mediaAlt(about.photo)} />
          </div>
        )}
      </div>

      {about.quote && (
        <div className="ab-aim">
          <p style={{ '--c': about.quote.split(' ').filter(Boolean).length } as React.CSSProperties}>
            <Words text={about.quote} />
          </p>
        </div>
      )}

      {milestones.length > 0 && (
        <div className="yrs">
          <div className="yrs-pin">
            <div aria-hidden="true" className="odo">
              {[0, 1, 2, 3].map((i) => (
                <span key={i}>{DIGIT_STRIP}</span>
              ))}
            </div>
            {milestones.map((m, i) => {
              const isLast = i === milestones.length - 1
              return (
                <div className="yr" key={m.id ?? i}>
                  <div className="yr-say">
                    <h2>{m.year}</h2>
                    <h3>{m.label}</h3>
                    {m.detail && <p>{m.detail}</p>}
                  </div>
                  {isLast ? (
                    <div className="yr-pic now">
                      <ClinicDirectoryList clinics={clinics} />
                    </div>
                  ) : m.photo ? (
                    <div className={`yr-pic${i === 1 ? ' lab' : ''}`}>
                      <img src={mediaUrl(m.photo)} alt={mediaAlt(m.photo)} />
                    </div>
                  ) : (
                    <div className="yr-pic mark">
                      <div className="ab-wordmark">
                        <span>Shwe Denti</span>
                        <span>Co.,Ltd.</span>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      <div className="ab-do">
        <div className="ab-side">
          <h2>{about.missionHeading}</h2>
          {about.commitmentsPhoto && (
            <figure>
              <img src={mediaUrl(about.commitmentsPhoto)} alt={mediaAlt(about.commitmentsPhoto)} />
            </figure>
          )}
        </div>
        {commitments.length > 0 && (
          <ul>
            {commitments.map((c, i) => (
              <li key={c.id ?? i}>
                {COMMIT_ICONS[i % COMMIT_ICONS.length]}
                <div>
                  <h3>{c.title}</h3>
                  <p>{c.description}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="ab-two">
        <div>
          <h2>{about.educationHeading}</h2>
          {about.educationBody && <p>{about.educationBody}</p>}
        </div>
        <div>
          <h2>{about.communityHeading}</h2>
          {about.communityBody && <p>{about.communityBody}</p>}
        </div>
      </div>

      <div className="ab-end">
        <div>
          <h2>{about.closingHeading}</h2>
          <div>
            {about.bookingHref && (
              <a className="btn dark" href={about.bookingHref} rel="noopener" target="_blank">
                {about.bookingLabel}
              </a>
            )}
            <a className="btn line" href={about.ctaHref || '/#clinics'}>
              {about.ctaLabel}
            </a>
          </div>
        </div>
        {about.closingPhoto && (
          <figure>
            <img src={mediaUrl(about.closingPhoto)} alt={mediaAlt(about.closingPhoto)} />
          </figure>
        )}
      </div>

      <AboutScrollEngine years={years} />
    </main>
  )
}
