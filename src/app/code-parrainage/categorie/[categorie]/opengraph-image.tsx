import { ogCard, OG_SIZE } from '@/lib/og-card'
import { CATEGORY_BY_SLUG } from '@/data/categories'

// Image de partage des hubs catégorie (le bloc openGraph de la page remplaçait
// celui du layout : sans ce fichier, aucune image dans l'aperçu).
export const alt = 'Codes de parrainage par catégorie sur codedeparrainage.com'
export const size = OG_SIZE
export const contentType = 'image/png'

export default async function Image({ params }: { params: Promise<{ categorie: string }> }) {
  const { categorie } = await params
  const cat = CATEGORY_BY_SLUG[categorie]
  return ogCard({
    kicker: 'Codes de parrainage',
    title: cat ? cat.label : 'Toutes les catégories',
    footer: cat ? `${cat.brands.length} marques suivies par la communauté` : 'Des codes publiés par des clients des marques.',
    betting: categorie === 'paris-sportifs',
  })
}
