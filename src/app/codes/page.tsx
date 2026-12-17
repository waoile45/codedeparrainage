import CodesClient from './CodesClient'
import { createAnonSupabase } from '@/lib/supabase-server'
import { formatBrandName } from '@/lib/seo'
import { CATEGORIES } from '@/data/categories'
import { pageMeta } from '@/lib/page-meta'
import { avecNotes, chargerLot, chargerNotes, type LotCodes } from '@/lib/codes-feed'

// ISR 15 min : le premier lot de codes est envoyé avec la page
export const revalidate = 900

export const metadata = pageMeta({
  path: '/codes',
  title: 'Tous les codes de parrainage — codedeparrainage.com',
  description: 'Parcours tous les codes de parrainage publiés par les membres : banque, paris sportifs, crypto, cashback. Les codes remontés récemment passent en tête.',
})

/**
 * Annuaire crawlable server-rendered : chaque marque avec ≥1 code actif est
 * liée ici → aucune page « argent » orpheline, sans dépendre du JS client.
 */
async function getActiveBrands(): Promise<{ slug: string; name: string }[]> {
  const supabase = createAnonSupabase()
  const { data } = await supabase
    .from('announcements')
    .select('companies (name, url_slug)')
  const seen = new Map<string, string>()
  for (const row of (data ?? []) as any[]) {
    const c = row.companies
    if (c?.url_slug && !seen.has(c.url_slug)) seen.set(c.url_slug, formatBrandName(c.name))
  }
  return [...seen.entries()]
    .map(([slug, name]) => ({ slug, name }))
    .sort((a, b) => a.name.localeCompare(b.name, 'fr'))
}

/** Premier lot de codes + total. En cas d'échec, null : le navigateur charge lui-même. */
async function getPremierLot(): Promise<{ initial: LotCodes | null; total: number | null }> {
  const supabase = createAnonSupabase()
  try {
    const [lot, { count }] = await Promise.all([
      chargerLot(supabase, { page: 0, sort: 'popular' }),
      supabase.from('announcements').select('id', { count: 'exact', head: true }),
    ])
    const notes = await chargerNotes(supabase, lot.codes.map((c) => c.id))
    return { initial: { ...lot, codes: avecNotes(lot.codes, notes) }, total: count ?? null }
  } catch {
    return { initial: null, total: null }
  }
}

export default async function CodesPage() {
  const [brands, { initial, total }] = await Promise.all([getActiveBrands(), getPremierLot()])

  return (
    <>
      {/* Interface interactive — même comportement qu'avant.
          (Le H1 de la page est rendu par CodesClient, côté serveur aussi.) */}
      <CodesClient initial={initial} initialTotal={total} />

      {/* ── Annuaire crawlable : marques avec codes actifs + hubs catégorie ── */}
      <section
        aria-label="Toutes les marques avec codes actifs"
        style={{ position: 'relative', zIndex: 1, maxWidth: 940, margin: '0 auto', padding: '0 var(--gutter) 5rem', fontFamily: "var(--font-text)" }}
      >
        <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: '1rem', color: 'var(--text-strong)', margin: '0 0 1rem' }}>
          Toutes les marques avec codes actifs
        </h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: '2rem' }}>
          {brands.map((b) => (
            <a
              key={b.slug}
              href={`/code-parrainage/${b.slug}`}
              style={{ fontSize: '.8rem', padding: '.4rem .875rem', borderRadius: 10, background: 'var(--bg-card-md)', border: '1px solid var(--border)', color: 'var(--text-dim)', textDecoration: 'none' }}
            >
              {b.name}
            </a>
          ))}
        </div>

        <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: '1rem', color: 'var(--text-strong)', margin: '0 0 1rem' }}>
          Parcourir par catégorie
        </h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {CATEGORIES.map((c) => (
            <a
              key={c.slug}
              href={`/code-parrainage/categorie/${c.slug}`}
              style={{ fontSize: '.8rem', padding: '.4rem .875rem', borderRadius: 10, background: 'rgba(255,212,59,.1)', border: '1px solid rgba(255,212,59,.25)', color: 'var(--accent-text)', textDecoration: 'none', fontWeight: 600 }}
            >
              {c.label}
            </a>
          ))}
        </div>
      </section>
    </>
  )
}
