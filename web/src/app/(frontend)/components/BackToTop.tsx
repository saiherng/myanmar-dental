'use client'

export default function BackToTop() {
  return (
    <a
      href="#"
      onClick={(e) => {
        e.preventDefault()
        scrollTo({ top: 0 })
      }}
    >
      Back to top
    </a>
  )
}
