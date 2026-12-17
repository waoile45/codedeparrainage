import type { SupabaseClient } from "@supabase/supabase-js";

// Lecture des codes de l'annuaire, partagée entre le serveur (premier lot,
// envoyé avec la page) et le navigateur (filtres, tri, « Voir plus »).

export interface CodeCard {
  id: string;
  userId: string;
  brand: string;
  slug: string;
  description: string;
  reward: string;
  code: string;
  category: string;
  parrain: string;
  niveau: string;
  boosted: boolean;
  avgRating: number;
  testsOk: number;
  testsKo: number;
  lastTestedAt: string | null;
  ratingCount: number;
  topTag: string;
}

/** `total` : nombre de codes en base pour ce filtre, pas seulement ceux du lot. */
export type LotCodes = { codes: CodeCard[]; hasMore: boolean; total: number | null };
type Note = { announcement_id: string; rating: number | null; tags: string[] | null };
type Ligne = {
  id: string; user_id: string | null; code: string; description: string | null;
  tests_ok: number | null; tests_ko: number | null; last_tested_at: string | null;
  companies: { name: string; slug: string; category: string; referral_bonus_description: string | null } | null;
  users: { pseudo: string | null; level: string | null } | null;
  boosts: { active: boolean; ends_at: string }[] | null;
};

export const PAGE_SIZE = 20;
const SELECT = "id, user_id, code, description, bumps_today, created_at, tests_ok, tests_ko, last_tested_at, companies(name, slug, category, referral_bonus_description), users(pseudo, level), boosts(active, ends_at)";

function versCarte(row: Ligne): CodeCard {
  // Gain personnalisé éventuel, en première ligne : __gain__texte\nreste
  const brut = row.description ?? "";
  const aGain = brut.startsWith("__gain__");
  const [premiere, ...reste] = brut.split("\n");
  const gain = aGain ? premiere.replace("__gain__", "").trim() : null;
  const description = aGain ? reste.join("\n").trim() : brut;
  return {
    id:           row.id,
    userId:       row.user_id ?? "",
    code:         row.code,
    description:  description || row.companies?.referral_bonus_description || "",
    boosted:      (row.boosts ?? []).some((b) => b.active && new Date(b.ends_at) > new Date()),
    brand:        row.companies?.name ?? "Inconnu",
    slug:         row.companies?.slug ?? "",
    category:     row.companies?.category ?? "shopping",
    reward:       gain ?? row.companies?.referral_bonus_description ?? "Offre de bienvenue",
    parrain:      row.users?.pseudo ?? "Anonyme",
    niveau:       row.users?.level ?? "Débutant",
    testsOk:      row.tests_ok ?? 0,
    testsKo:      row.tests_ko ?? 0,
    lastTestedAt: row.last_tested_at ?? null,
    avgRating: 0, ratingCount: 0, topTag: "",
  };
}

/** Un lot de codes. En tri « Populaires », toutes les annonces boostées ouvrent le premier lot. */
export async function chargerLot(
  sb: SupabaseClient,
  { page, sort, categorie = null, taille = PAGE_SIZE }: { page: number; sort: "popular" | "recent"; categorie?: string | null; taille?: number },
): Promise<LotCodes> {
  // Filtre par catégorie dans la même requête : !inner écarte les autres marques.
  const colonnes = categorie ? SELECT.replace("companies(", "companies!inner(") : SELECT;
  let lot = sb.from("announcements").select(colonnes, { count: "exact" }).range(page * taille, (page + 1) * taille - 1);
  if (sort === "popular") lot = lot.order("bumps_today", { ascending: false });
  lot = lot.order("created_at", { ascending: false }).order("id");
  if (categorie) lot = lot.eq("companies.category", categorie);

  let boostees: PromiseLike<{ data: unknown }> = Promise.resolve({ data: [] });
  if (sort === "popular" && page === 0) {
    let bq = sb.from("announcements")
      .select(colonnes.replace("boosts(active, ends_at)", "boosts!inner(active, ends_at)"))
      .eq("boosts.active", true)
      .gt("boosts.ends_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .limit(60);
    if (categorie) bq = bq.eq("companies.category", categorie);
    boostees = bq;
  }

  const [{ data, error, count }, { data: bdata }] = await Promise.all([lot, boostees]);
  if (error) throw error;
  const lignes = (data ?? []) as unknown as Ligne[];
  const tete = (bdata ?? []) as Ligne[];
  const vues = new Set(tete.map((r) => r.id));
  const codes = [...tete, ...lignes.filter((r) => !vues.has(r.id))].map(versCarte);
  // Tri stable : à boost égal, l'ordre de la requête est conservé.
  if (sort === "popular") codes.sort((a, b) => Number(b.boosted) - Number(a.boosted));
  return { codes, hasMore: lignes.length === taille, total: count ?? null };
}

/** Ajoute les notes des membres aux cartes. */
export async function chargerNotes(sb: SupabaseClient, ids: string[]): Promise<Note[]> {
  if (ids.length === 0) return [];
  const { data } = await sb.from("user_ratings").select("announcement_id, rating, tags").in("announcement_id", ids);
  return (data ?? []) as Note[];
}

export function avecNotes(codes: CodeCard[], notes: Note[]): CodeCard[] {
  return codes.map((c) => {
    const lignes = notes.filter((n) => n.announcement_id === c.id);
    if (lignes.length === 0) return c;
    const valeurs = lignes.map((n) => n.rating).filter((n): n is number => !!n);
    const tags: Record<string, number> = {};
    for (const n of lignes) for (const t of n.tags ?? []) tags[t] = (tags[t] ?? 0) + 1;
    return {
      ...c,
      avgRating: valeurs.length ? valeurs.reduce((a, b) => a + b, 0) / valeurs.length : 0,
      ratingCount: lignes.length,
      topTag: Object.entries(tags).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "",
    };
  });
}

/** Tous les codes d'un filtre, pour la recherche (1 000 lignes au plus par requête). */
export async function chargerTout(sb: SupabaseClient, sort: "popular" | "recent", categorie: string | null): Promise<CodeCard[]> {
  const tous = new Map<string, CodeCard>();
  for (let page = 0; ; page++) {
    const { codes, hasMore } = await chargerLot(sb, { page, sort, categorie, taille: 1000 });
    for (const c of codes) if (!tous.has(c.id)) tous.set(c.id, c);
    if (!hasMore) return [...tous.values()];
  }
}

// Autres noms sous lesquels une marque est cherchée.
const ALIAS: Record<string, string> = {
  "boursorama.com": "boursobank bourso",
  "sumeria.fr": "sumeria",
  "red-by-sfr.fr": "sfr",
};

/** Minuscules, sans accents ni ponctuation : « Énergie » et « energie » se valent. */
const simplifier = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const colle = (s: string) => s.replace(/ /g, "");

/** Codes contenant tous les mots cherchés ; les marques correspondantes passent devant. */
export function chercher(codes: CodeCard[], recherche: string, libelles: Record<string, string>): CodeCard[] {
  const q = simplifier(recherche);
  if (!q) return codes;
  const mots = q.split(" ");
  const parMarque: CodeCard[] = [], autres: CodeCard[] = [];
  for (const c of codes) {
    const marque = simplifier(`${c.brand} ${c.slug} ${ALIAS[c.slug] ?? ""}`);
    if (mots.every((m) => marque.includes(m)) || colle(marque).includes(colle(q))) { parMarque.push(c); continue; }
    const reste = simplifier(`${c.code} ${c.description} ${c.reward} ${c.parrain} ${libelles[c.category] ?? ""}`);
    if (mots.every((m) => marque.includes(m) || reste.includes(m))) autres.push(c);
  }
  return [...parMarque, ...autres];
}
