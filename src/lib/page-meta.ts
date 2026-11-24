import type { Metadata } from 'next'
import { SITE_URL } from '@/lib/seo'

/**
 * Métadonnées complètes d'une page fixe : titre, description, canonical,
 * Open Graph (avec og:url) et carte Twitter.
 *
 * Piège Next.js : un bloc `openGraph` défini par une page REMPLACE celui du
 * parent, image comprise. On repointe donc explicitement vers l'image par
 * défaut (src/app/opengraph-image.tsx), sinon l'aperçu de partage n'en a aucune.
 */
export function pageMeta(opts: { path: string; title: string; description: string; noindex?: boolean }): Metadata {
  const url = `${SITE_URL}${opts.path}`
  const images = [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'codedeparrainage.com' }]
  return {
    title: { absolute: opts.title },
    description: opts.description,
    alternates: { canonical: url },
    ...(opts.noindex ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title: opts.title,
      description: opts.description,
      url,
      type: 'website',
      siteName: 'codedeparrainage.com',
      locale: 'fr_FR',
      images,
    },
    twitter: { card: 'summary_large_image', title: opts.title, description: opts.description, images: ['/opengraph-image'] },
  }
}
