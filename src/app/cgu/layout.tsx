import { pageMeta } from '@/lib/page-meta'

// La page est un client component : ses métadonnées vivent ici. Sans ce fichier,
// elle héritait du titre et de la description par défaut (dupliqués entre les pages légales).
export const metadata = pageMeta({
  path: '/cgu',
  title: "Conditions générales d'utilisation — codedeparrainage.com",
  description: "Règles d'utilisation de codedeparrainage.com : compte membre, publication des codes de parrainage, XP et récompenses, crédits Boost, comportements interdits.",
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
