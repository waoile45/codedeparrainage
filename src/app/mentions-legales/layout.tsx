import { pageMeta } from '@/lib/page-meta'

// La page est un client component : ses métadonnées vivent ici. Sans ce fichier,
// elle héritait du titre et de la description par défaut (dupliqués entre les pages légales).
export const metadata = pageMeta({
  path: '/mentions-legales',
  title: "Mentions légales — codedeparrainage.com",
  description: "Éditeur et hébergeur de codedeparrainage.com, propriété intellectuelle, limites de responsabilité et droit applicable au site de codes de parrainage.",
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
