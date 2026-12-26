import type { Footer as FooterDoc, Media } from '@/payload-types'
import BackToTop from './BackToTop'
import ContactForm from './ContactForm'

function mediaUrl(m: Media | number | null | undefined) {
  return typeof m === 'object' && m?.url ? m.url : ''
}

function mediaAlt(m: Media | number | null | undefined) {
  return typeof m === 'object' && m?.alt ? m.alt : ''
}

function telHref(displayNumber: string) {
  const digits = displayNumber.replace(/ /g, '').slice(1)
  return `tel:+95${digits}`
}

// The "contact us" form is its own light content section (kept separate from
// the footer below), so it reads as something to use, not footer boilerplate.
export default function Footer({
  footer,
  hideContactForm,
}: {
  footer: FooterDoc
  hideContactForm?: boolean
}) {
  return (
    <>
      {!hideContactForm && (
        <section id="contact" className="contact pad">
          <div className="contact-top">
            <h2>{footer.contactForm?.heading}</h2>
            {footer.contactForm?.intro && <p>{footer.contactForm.intro}</p>}
          </div>
          <div className="contact-card">
            <ContactForm buttonLabel={footer.contactForm?.buttonLabel} />
          </div>
        </section>
      )}

      <footer className="ft">
        <div className="ft-cta">
          <h2>{footer.ctaHeading}</h2>
          <a className="btn" href={footer.ctaHref || '/lab-order'}>
            {footer.ctaLabel}
          </a>
        </div>
        <div className="ft-cols">
          <div>
            <span className="ft-logo">
              <img src={mediaUrl(footer.logo)} alt={mediaAlt(footer.logo)} />
            </span>
            <p>{footer.tagline}</p>
          </div>
          <nav aria-label="Footer">
            <h3>Explore</h3>
            {footer.exploreLinks?.map((l, i) => (
              <a key={i} href={l.href}>
                {l.label}
              </a>
            ))}
          </nav>
          <div>
            <h3>{footer.labColumn?.heading}</h3>
            <p>{footer.labColumn?.address}</p>
            {footer.labColumn?.phones?.map((ph, i) => (
              <a key={i} href={telHref(ph.number)}>
                {ph.number}
              </a>
            ))}
          </div>
          <div>
            <h3>{footer.officeColumn?.heading}</h3>
            <p>{footer.officeColumn?.address}</p>
            {footer.officeColumn?.phones?.map((ph, i) => (
              <a key={i} href={telHref(ph.number)}>
                {ph.number}
              </a>
            ))}
            {footer.officeColumn?.links?.map((l, i) => (
              <a key={i} href={l.href} target="_blank" rel="noopener">
                {l.label}
              </a>
            ))}
          </div>
        </div>
        <div className="ft-end">
          <span>{footer.copyright}</span>
          <BackToTop />
        </div>
      </footer>
    </>
  )
}
