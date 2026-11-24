import { createAnonSupabase } from '@/lib/supabase-server'
import { formatBrandName, shortBonus } from '@/lib/seo'
import { ogCard, OG_SIZE } from '@/lib/og-card'
import { CATEGORIES } from '@/data/categories'

// Image de partage propre à chaque marque : c'est elle qui s'affiche quand un
// membre partage son code (WhatsApp, Messenger, X…). Sans ce fichier, le bloc
// openGraph de la page remplaçait celui du layout et l'aperçu n'avait aucune image.
export const alt = 'Code parrainage partagé sur codedeparrainage.com'
export const size = OG_SIZE
export const contentType = 'image/png'
export const revalidate = 14400 // même rythme que la page

const BETTING = new Set(CATEGORIES.find((c) => c.slug === 'paris-sportifs')?.brands ?? [])

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = createAnonSupabase()
  const { data: companies } = await supabase
    .from('companies')
    .select('id, name, referral_bonus_description')
    .eq('url_slug', slug)

  if (!companies || companies.length === 0) {
    return ogCard({ kicker: 'Codes de parrainage', title: 'codedeparrainage.com', footer: 'Des codes publiés par des clients des marques.' })
  }

  // Même règle que la page : la ligne avec offre renseignée fait foi.
  const company = companies.find((c) => c.referral_bonus_description) ?? companies[0]
  const { count } = await supabase
    .from('announcements')
    .select('id', { count: 'exact', head: true })
    .in('company_id', companies.map((c) => c.id))

  const n = count ?? 0
  return ogCard({
    kicker: 'Code parrainage',
    title: formatBrandName(company.name),
    highlight: shortBonus(company.referral_bonus_description),
    footer: n === 0 ? 'Pas encore de code : publie le premier.' : `${n} code${n > 1 ? 's' : ''} partagé${n > 1 ? 's' : ''} par des membres`,
    betting: BETTING.has(slug),
  })
}
