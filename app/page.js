import Image from 'next/image'
import ShowCard from '@/components/ShowCard'
import PlaylistEmbeds from '@/components/PlaylistEmbeds'
import SiteHeader from '@/components/SiteHeader'
import Reveal from '@/components/Reveal'
import { headers } from 'next/headers'

function formatDate(dateOrIso) {
  try {
    const d = dateOrIso instanceof Date ? dateOrIso : new Date(dateOrIso)
    return new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'full',
      timeStyle: 'short',
      timeZone: 'America/Sao_Paulo'
    }).format(d)
  } catch (e) {
    return String(dateOrIso)
  }
}

function parseShowDate(iso) {
  if (!iso || typeof iso !== 'string') return new Date(NaN)
  const hasTZ = /([+-]\d{2}:\d{2}|Z)$/i.test(iso)
  const normalized = iso.replace(' ', 'T')
  const sp = hasTZ ? normalized : `${normalized}-03:00`
  return new Date(sp)
}

function whatsappHref(contact) {
  const phone = contact?.whatsapp || '5519996538569'
  const message = encodeURIComponent(contact?.message || 'Olá! Quero contratar a banda para um show.')
  return `https://wa.me/${phone}?text=${message}`
}

function WhatsAppButton({ className = '', label = 'Contate-nos', contact }) {
  return (
    <a href={whatsappHref(contact)} target="_blank" rel="noopener noreferrer" className={`btn btn-accent ${className}`}>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden>
        <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.46.03.11 5.38.11 12c0 2.11.55 4.18 1.6 6.01L0 24l6.15-1.6A11.87 11.87 0 0 0 12.06 24c6.62 0 11.97-5.35 11.97-12 0-3.2-1.25-6.21-3.51-8.52ZM12.06 22c-1.86 0-3.68-.5-5.27-1.44l-.38-.23-3.65.95.98-3.56-.25-.4A9.9 9.9 0 0 1 2.11 12C2.1 6.47 6.53 2.04 12.06 2.04c2.64 0 5.12 1.03 6.98 2.9a9.89 9.89 0 0 1 2.98 7.06c0 5.53-4.51 10-9.96 10Zm5.7-7.44c-.31-.16-1.83-.9-2.12-1-.29-.11-.5-.16-.72.16-.21.31-.82 1-.99 1.2-.18.2-.36.22-.67.06-.31-.16-1.32-.49-2.51-1.56-.93-.83-1.56-1.86-1.74-2.17-.18-.31-.02-.48.14-.64.14-.14.31-.36.47-.54.16-.18.21-.31.31-.52.1-.2.05-.39-.03-.55-.08-.16-.72-1.75-.98-2.4-.26-.62-.52-.54-.72-.55l-.61-.01c-.2 0-.52.07-.79.39-.27.31-1.04 1.02-1.04 2.49 0 1.47 1.07 2.89 1.22 3.09.15.2 2.11 3.23 5.11 4.53.71.31 1.26.5 1.69.64.71.23 1.36.2 1.87.12.57-.08 1.83-.75 2.09-1.49.26-.73.26-1.35.18-1.49-.08-.14-.28-.22-.59-.38Z"/>
      </svg>
      <span>{label}</span>
    </a>
  )
}

// Texto oficial da seção "Sobre a banda"
const ABOUT_PARAGRAPHS = [
  'A Retrôvers é um convite para voltar no tempo e reviver o melhor do rock nacional. Nosso show faz uma viagem no tempo e te leva para a musicalidade da jovem guarda na década de 60 e 70, retorna aos bailinhos dançantes e os grandes sucessos dos anos 80 e 90 e a nostalgia dos anos 2000.',
  'Com uma identidade autêntica, energia jovem e arranjos com muita personalidade, a Retrôvers faz de cada apresentação uma experiência musical para o ouvinte, interpretando clássicos do rock nacional que atravessam gerações e um repertório com hits que todo mundo conhece e canta junto.',
  'Contrate nossa banda e conheça nosso show cheio de presença, animação, interação e com muita qualidade musical, prezando sempre pela conexão com o público que faz a diferença.',
]

const ERAS = [
  { year: '60·70', label: 'Jovem Guarda' },
  { year: '80', label: 'Bailinhos' },
  { year: '90', label: 'Grandes sucessos' },
  { year: '2000', label: 'Nostalgia' },
]

const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

// Ajusta a formação atual: Davi no teclado/guitarra e Bruno Rosolem no baixo
function applyLineup(members) {
  const list = (members || []).map(m => (
    norm(m.name).startsWith('davi') ? { ...m, role: 'Teclado / Guitarra' } : m
  ))
  const bruno = list.findIndex(m => norm(m.name).includes('bruno'))
  if (bruno === -1) {
    list.push({ name: 'Bruno Rosolem', role: 'Baixo', image: '/images/bruno.webp' })
  } else if (!list[bruno].image) {
    list[bruno] = { ...list[bruno], image: '/images/bruno.webp' }
  }
  return list
}

function resolveMemberImage(src) {
  if (!src || typeof src !== 'string') return null
  const m = src.match(/^\/?images\/(.+)$/)
  if (m) return `/api/images/by-name?name=${encodeURIComponent(m[1])}`
  return src
}

function initials(name) {
  return String(name || '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase()
}

export default async function Page() {
  const now = Date.now()
  let shows = []
  let band = {
    name: 'Retrôvers',
    about: { paragraphs: [] },
    members: [],
    formats: { acoustic: '', electric: '' },
    contact: { whatsapp: '', message: '' },
    playlists: { apple: '' },
  }
  const hdrs = await headers()
  const host = hdrs.get('host') || 'localhost:3000'
  const proto = hdrs.get('x-forwarded-proto') || 'http'
  const origin = `${proto}://${host}`
  try {
    const [showsRes, bandRes] = await Promise.all([
      fetch(`${origin}/api/shows?upcoming=1`, { cache: 'no-store' }),
      fetch(`${origin}/api/band`, { cache: 'no-store' })
    ])
    if (showsRes.ok) {
      const apiShows = await showsRes.json()
      shows = (apiShows || [])
        .map(s => ({...s, _date: parseShowDate(s.date)}))
        .filter(s => s._date instanceof Date && !isNaN(s._date) && s._date.getTime() >= now && !s.particular)
        .sort((a, b) => a._date - b._date)
        .map(({ _date, ...s }) => ({...s, whenFormatted: formatDate(_date)}))
    }
    if (bandRes.ok) {
      const apiBand = await bandRes.json()
      band = {
        ...band,
        ...apiBand,
        about: apiBand?.about || band.about,
        members: Array.isArray(apiBand?.members) ? apiBand.members : band.members,
        formats: apiBand?.formats || band.formats,
        contact: apiBand?.contact || band.contact,
        playlists: apiBand?.playlists || band.playlists,
      }
    }
  } catch (e) {
    // fall back to empty shows on error
    shows = []
  }

  band.members = applyLineup(band.members)
  const waHref = whatsappHref(band.contact)
  const nextShow = shows[0]
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'MusicGroup',
    name: band.name,
    url: 'https://retrovers.com.br/',
    genre: 'Rock',
    image: `${origin}/api/images/by-name?name=logo.png`,
    member: band.members.map(m => ({ '@type': 'Person', name: m.name })),
    sameAs: [
      band.playlists?.apple
    ].filter(Boolean),
    event: nextShow ? {
      '@type': 'Event',
      name: `${band.name} - ${nextShow.venue}`,
      startDate: nextShow.date,
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      eventStatus: 'https://schema.org/EventScheduled',
      image: (() => {
        if (!nextShow.image) return `${origin}/api/images/by-name?name=logo.png`
        if (typeof nextShow.image === 'string' && nextShow.image.startsWith('/images/')) {
          const name = nextShow.image.replace(/^\/images\//,'')
          return `${origin}/api/images/by-name?name=${encodeURIComponent(name)}`
        }
        // external or already proxied
        if (nextShow.image.startsWith('/api/images/')) return `${origin}${nextShow.image}`
        return nextShow.image
      })(),
      location: {
        '@type': 'Place',
        name: nextShow.venue,
        address: nextShow.location?.address || nextShow.city,
      },
      description: nextShow.description,
      url: 'https://retrovers.com.br/',
    } : undefined,
  }

  return (
    <main id="top">
      <script type="application/ld+json" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Reveal />
      <SiteHeader name={band.name} whatsappHref={waHref} />

      {/* Hero */}
      <section className="hero">
        <div className="hero-bg" aria-hidden>
          <Image src="/images/sobre-banda.webp" alt="" fill quality={40} className="hero-photo-blur" sizes="50vw" />
          <Image src="/images/sobre-banda.webp" alt="" fill priority quality={90} className="hero-photo" sizes="100vw" />
        </div>
        <div className="hero-glow" aria-hidden />
        <div className="grain" aria-hidden />

        <div className="hero-inner">
          <p className="eyebrow hero-anim" style={{ '--d': '0.1s' }}>
            <span className="rec-dot" /> Rock nacional · anos 60 a 2000
          </p>
          <h1 className="title hero-anim" style={{ '--d': '0.25s' }}>
            {band.name}
          </h1>
          <p className="subtitle hero-anim" style={{ '--d': '0.45s' }}>
            Uma viagem no tempo pelo melhor do rock nacional — da Jovem Guarda aos anos 2000, em shows acústicos e elétricos.
          </p>
          <div className="hero-actions hero-anim" style={{ '--d': '0.6s' }}>
            <WhatsAppButton contact={band.contact} label="Contratar show" className="btn-lg" />
            <a href="#shows" className="btn btn-ghost btn-lg">Próximos shows <span aria-hidden>→</span></a>
          </div>
        </div>

        <a href="#shows" className="scroll-cue" aria-label="Rolar para os shows"><span /></a>
      </section>

      {/* Faixa de décadas */}
      <div className="marquee" aria-hidden>
        <div className="marquee-track">
          {[0, 1].map(k => (
            <div className="marquee-group" key={k}>
              {['Jovem Guarda', 'Anos 70', 'Bailinhos dos 80', 'Hits dos 90', 'Nostalgia 2000', 'Rock Nacional', 'Ao vivo'].map(t => (
                <span key={t}>{t}<i>✦</i></span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Próximos Shows */}
      <section id="shows" className="section">
        <header className="section-head" data-reveal>
          <span className="kicker">01 — Agenda</span>
          <h2 className="section-title">Próximos shows</h2>
        </header>
        <div className="shows-grid">
          {shows.length === 0 && (
            <div className="empty-card" data-reveal>
              <p>Em breve divulgaremos novas datas.</p>
              <WhatsAppButton contact={band.contact} label="Leve a Retrôvers pro seu evento" />
            </div>
          )}
          {shows.map((s, i) => (
            <div key={s.id} data-reveal style={{ '--d': `${Math.min(i, 5) * 0.08}s` }}>
              <ShowCard show={s} />
            </div>
          ))}
        </div>
      </section>

      {/* Sobre a banda */}
      <section id="sobre" className="section">
        <header className="section-head" data-reveal>
          <span className="kicker">02 — A banda</span>
          <h2 className="section-title">Sobre a banda</h2>
        </header>
        <div className="about">
          <figure className="about-photo" data-reveal>
            <div className="about-photo-frame">
              <Image src="/images/sobre-banda.webp" alt={`Integrantes da ${band.name}`} fill className="img" sizes="(max-width: 1240px) 96vw, 1200px" quality={90} />
            </div>
            {band.members.length > 1 && (
              <figcaption className="about-badge">
                <strong>{band.members.length}</strong>
                <span>músicos no palco</span>
              </figcaption>
            )}
          </figure>
          <div className="about-text">
            {ABOUT_PARAGRAPHS.map((p, i) => (
              <p key={i} className={`para ${i === 0 ? 'lead' : ''}`} data-reveal style={{ '--d': `${i * 0.1}s` }}>{p}</p>
            ))}
            <ol className="eras" data-reveal>
              {ERAS.map(e => (
                <li key={e.year}>
                  <span className="era-year">{e.year}</span>
                  <span className="era-label">{e.label}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Artistas */}
      <section id="artistas" className="section">
        <header className="section-head" data-reveal>
          <span className="kicker">03 — Formação</span>
          <h2 className="section-title">Artistas</h2>
        </header>
        <div className="members-grid">
          {band.members.map((m, i) => {
            const img = resolveMemberImage(m.image)
            return (
              <article key={m.name} className="member-card" data-reveal style={{ '--d': `${i * 0.08}s` }}>
                <div className="avatar">
                  {img
                    ? <Image src={img} alt={m.name} fill className="img" sizes="160px" />
                    : <span className="avatar-initials" aria-hidden>{initials(m.name)}</span>}
                </div>
                <h3 className="member-name">{m.name}</h3>
                <p className="member-role">{m.role}</p>
              </article>
            )
          })}
        </div>
      </section>

      {/* Formatos */}
      <section id="formatos" className="section">
        <header className="section-head" data-reveal>
          <span className="kicker">04 — Shows</span>
          <h2 className="section-title">Formatos</h2>
        </header>
        <div className="plans">
          <article className="plan plan-acoustic" data-reveal>
            <span className="plan-icon" aria-hidden><i className="fa-solid fa-guitar" /></span>
            <h3>Acústico</h3>
            <p className="plan-desc">{band.formats?.acoustic}</p>
            <ul className="plan-list">
              <li>Volume controlado e clima intimista</li>
              <li>Violões e percussões leves</li>
              <li>Ideal para restaurantes, lounges e eventos sociais</li>
            </ul>
            <WhatsAppButton className="plan-cta btn-ghost-accent" label="Reservar Acústico" contact={band.contact} />
          </article>
          <article className="plan plan-electric featured" data-reveal style={{ '--d': '0.12s' }}>
            <div className="badge">Mais pedido</div>
            <span className="plan-icon" aria-hidden><i className="fa-solid fa-bolt" /></span>
            <h3>Elétrico</h3>
            <p className="plan-desc">{band.formats?.electric}</p>
            <ul className="plan-list">
              <li>Energia alta e presença de palco</li>
              <li>Guitarras marcantes e repertório de hits</li>
              <li>Perfeito para festas e eventos maiores</li>
            </ul>
            <WhatsAppButton className="plan-cta" label="Reservar Elétrico" contact={band.contact} />
          </article>
        </div>
      </section>

      {/* Repertório (Playlists) */}
      <section id="repertorio" className="section">
        <header className="section-head" data-reveal>
          <span className="kicker">05 — Setlist</span>
          <h2 className="section-title">Repertório</h2>
        </header>
        <div data-reveal>
          <PlaylistEmbeds appleUrl={band.playlists?.apple} />
        </div>
      </section>

      {/* CTA final */}
      <section className="cta-band">
        <div className="cta-inner" data-reveal>
          <h2>Bora fazer seu evento <em>voltar no tempo?</em></h2>
          <p>Fale com a gente e monte o show ideal para sua festa, bar ou evento.</p>
          <WhatsAppButton contact={band.contact} label="Chamar no WhatsApp" className="btn-lg" />
        </div>
      </section>

      {/* Floating WhatsApp */}
      <WhatsAppButton className="floating" contact={band.contact} />

      <footer className="footer">
        <img src="/logo.png" alt="" width="48" height="48" className="footer-logo" />
        <small>© {new Date().getFullYear()} {band.name}. Todos os direitos reservados.</small>
      </footer>
    </main>
  )
}
