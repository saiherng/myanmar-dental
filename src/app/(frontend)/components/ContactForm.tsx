'use client'

import { useState, type FormEvent } from 'react'

type Status = 'idle' | 'sending' | 'sent' | 'error'

export default function ContactForm({ buttonLabel }: { buttonLabel?: string | null }) {
  const [values, setValues] = useState({ name: '', email: '', phone: '', message: '' })
  const [status, setStatus] = useState<Status>('idle')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setStatus('sending')
    try {
      const r = await fetch('/api/contact-messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      if (r.ok) {
        setStatus('sent')
        setValues({ name: '', email: '', phone: '', message: '' })
      } else {
        setStatus('error')
      }
    } catch {
      setStatus('error')
    }
  }

  if (status === 'sent') {
    return <p className="contact-form-sent">Thanks — we&apos;ll get back to you soon.</p>
  }

  return (
    <form className="contact-form-fields" onSubmit={handleSubmit}>
      <div className="contact-form-grid">
        <div className="contact-form-field">
          <label htmlFor="c-name">Name</label>
          <input
            id="c-name"
            required
            autoComplete="name"
            value={values.name}
            onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
          />
        </div>
        <div className="contact-form-field">
          <label htmlFor="c-phone">
            Phone <small>(optional)</small>
          </label>
          <input
            id="c-phone"
            type="tel"
            autoComplete="tel"
            value={values.phone}
            onChange={(e) => setValues((v) => ({ ...v, phone: e.target.value }))}
          />
        </div>
        <div className="contact-form-field wide">
          <label htmlFor="c-email">Email</label>
          <input
            id="c-email"
            type="email"
            required
            autoComplete="email"
            value={values.email}
            onChange={(e) => setValues((v) => ({ ...v, email: e.target.value }))}
          />
        </div>
        <div className="contact-form-field wide">
          <label htmlFor="c-message">Message</label>
          <textarea
            id="c-message"
            required
            value={values.message}
            onChange={(e) => setValues((v) => ({ ...v, message: e.target.value }))}
          />
        </div>
      </div>
      <button type="submit" className="btn" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : buttonLabel || 'Send message'}
      </button>
      <p className="contact-form-status" role="alert">
        {status === 'error' && 'Something went wrong — please try again, or call us directly.'}
      </p>
    </form>
  )
}
