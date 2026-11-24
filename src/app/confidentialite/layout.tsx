import { pageMeta } from '@/lib/page-meta'

// La page est un client component : ses métadonnées vivent ici. Sans ce fichier,
// elle héritait du titre et de la description par défaut (dupliqués entre les pages légales).
export const metadata = pageMeta({
  path: '/confidentialite',
  title: "Politique de confidentialité — codedeparrainage.com",
  description: "Données personnelles collectées par codedeparrainage.com, finalités, partage avec nos prestataires, durée de conservation et exercice de tes droits RGPD.",
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
