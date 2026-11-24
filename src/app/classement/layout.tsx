import type { Metadata } from 'next'
import { pageMeta } from '@/lib/page-meta'

// La page est un client component : ses métadonnées vivent ici.
export const metadata: Metadata = pageMeta({
  path: '/classement',
  title: 'Classement des parrains — codedeparrainage.com',
  description:
    'Les membres qui publient le plus de codes de parrainage et reçoivent les meilleurs avis. Classement mis à jour en continu à partir des XP gagnés sur le site.',
})

export default function ClassementLayout({ children }: { children: React.ReactNode }) {
  return children
}
