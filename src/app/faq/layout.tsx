import type { Metadata } from 'next'
import { pageMeta } from '@/lib/page-meta'

export const metadata: Metadata = pageMeta({
  path: '/faq',
  title: 'FAQ : XP, badges, publier et booster un code',
  description:
    'Comment gagner des XP, publier ou modifier un code de parrainage, booster une annonce et monter dans le classement de codedeparrainage.com.',
})

export default function FaqLayout({ children }: { children: React.ReactNode }) {
  return children
}
