import { ImageResponse } from 'next/og'

// Gabarit commun des images de partage (pages marque et catégorie), dans la
// lignée de src/app/opengraph-image.tsx. Couleurs en dur : Satori ne connaît pas
// les variables CSS et impose display:flex sur tout <div> à plusieurs enfants.

export const OG_SIZE = { width: 1200, height: 630 }

const INK = '#141414'
const PAPER = '#FAF8F3'
const YELLOW = '#FFD43B'
const ANJ = 'Jouer comporte des risques : endettement, isolement, dépendance. Pour être aidé, appelle le 09 74 75 13 13 (appel non surtaxé). Interdit aux moins de 18 ans.'

export function ogCard(opts: {
  kicker: string // petite ligne au-dessus du titre
  title: string // nom de la marque ou de la catégorie
  highlight?: string | null // prime, surlignée en jaune
  footer: string // ligne du bas (compteur réel)
  betting?: boolean // ajoute la mise en garde ANJ obligatoire
}) {
  const titleSize = opts.title.length > 22 ? 76 : 96
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 80px',
          background: '#121211',
          color: PAPER,
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 30, fontWeight: 800 }}>
          <svg width="50" height="36" viewBox="0 0 40 29">
            <path d="M4 0h32a4 4 0 0 1 4 4v6.5a4 4 0 0 0 0 8V25a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4v-6.5a4 4 0 0 0 0-8V4a4 4 0 0 1 4-4z" fill={YELLOW} />
            <path d="M27 4v21" stroke={INK} strokeWidth="2" strokeDasharray="2.4 2.6" strokeLinecap="round" />
            <path d="M13.5 9.2v10.6M8.2 14.5h10.6" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
          </svg>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <span>code</span>
            <span style={{ background: YELLOW, color: INK, padding: '0 8px', margin: '0 3px', borderRadius: 5 }}>de</span>
            <span>parrainage.com</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ display: 'flex', fontSize: 34, color: 'rgba(250,248,243,0.72)' }}>{opts.kicker}</div>
          <div style={{ display: 'flex', fontSize: titleSize, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2 }}>
            {opts.title}
          </div>
          {opts.highlight ? (
            <div style={{ display: 'flex' }}>
              <span style={{ background: YELLOW, color: INK, padding: '4px 18px', borderRadius: 8, fontSize: 46, fontWeight: 800 }}>
                {opts.highlight}
              </span>
            </div>
          ) : null}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', fontSize: 28, color: 'rgba(250,248,243,0.86)' }}>{opts.footer}</div>
          {opts.betting ? (
            <div style={{ display: 'flex', fontSize: 20, color: 'rgba(250,248,243,0.72)' }}>{ANJ}</div>
          ) : null}
        </div>
      </div>
    ),
    { ...OG_SIZE }
  )
}
