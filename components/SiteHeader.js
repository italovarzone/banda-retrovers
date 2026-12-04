'use client'

import { useEffect, useState } from 'react'

const LINKS = [
  { href: '#shows', label: 'Shows' },
  { href: '#sobre', label: 'Sobre' },
  { href: '#artistas', label: 'Artistas' },
  { href: '#formatos', label: 'Formatos' },
  { href: '#repertorio', label: 'Repertório' },
]

export default function SiteHeader({ name = 'Retrôvers', whatsappHref }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`}>
      <div className="site-header-inner">
        <a href="#top" className="brand" onClick={() => setOpen(false)}>
          <img src="/logo.png" alt="" width="36" height="36" />
          <span>{name}</span>
        </a>

        <nav className="nav" aria-label="Principal">
          {LINKS.map(l => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}>{l.label}</a>
          ))}
          <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn-accent btn-sm nav-cta">
            Contratar
          </a>
        </nav>

        <button
          type="button"
          className="nav-toggle"
          aria-label={open ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={open}
          onClick={() => setOpen(o => !o)}
        >
          <span /><span /><span />
        </button>
      </div>
    </header>
  )
}
