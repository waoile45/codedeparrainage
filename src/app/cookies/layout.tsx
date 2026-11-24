import { pageMeta } from '@/lib/page-meta'

// La page est un client component : ses métadonnées vivent ici. Sans ce fichier,
// elle héritait du titre et de la description par défaut (dupliqués entre les pages légales).
export const metadata = pageMeta({
  path: '/cookies',
  title: "Politique cookies — codedeparrainage.com",
  description: "Cookies utilisés par codedeparrainage.com : connexion, préférences d'affichage, paiement sécurisé et services tiers. Comment les gérer depuis ton navigateur.",
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
