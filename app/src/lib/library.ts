import type { BaseEntry, Manifest, ReviewEntry, Section } from '@/types/library'

export const CONTENT_CACHE = 'cryptolib-content-v1'

export const topicGroups = [
  { id: 'history', label: 'История' },
  { id: 'block-ciphers', label: 'Блочные шифры' },
  { id: 'asymmetric', label: 'Асимметричные механизмы' },
  { id: 'theory', label: 'Теория' },
  { id: 'post-quantum', label: 'Посткванты' },
  { id: 'misc', label: 'Разное' },
] as const

export type TopicGroupId = typeof topicGroups[number]['id']
export type TopicGroupFilter = 'all' | TopicGroupId

export function topicGroupOf(entry: BaseEntry): TopicGroupId {
  return topicGroups.some((group) => group.id === entry.group) ? entry.group as TopicGroupId : 'misc'
}

export function assetUrl(path: string) {
  const base = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`
  return `${base}${path}`
}

export function entryPath(entry: BaseEntry) {
  return (entry.artifacts.json ?? entry.artifacts.md)?.path ?? ''
}

export function stripFrontmatter(markdown: string) {
  return markdown
    .replace(/^---\n[\s\S]*?\n---\n/, '')
    .replace(/^\s*#\s+.*\n/, '')
    .trim()
}

export function formatDate(value: string | null) {
  if (!value) return ''
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(`${value.slice(0, 10)}T00:00:00Z`))
}

export function isReviewEntry(entry: BaseEntry): entry is ReviewEntry {
  return (entry.kind === 'eprint-review' || entry.kind === 'review-document')
    && Array.isArray((entry as ReviewEntry).paper_ids)
}

export function plural(value: number, one: string, few: string, many: string) {
  const mod100 = value % 100
  const mod10 = value % 10
  if (mod100 >= 11 && mod100 <= 14) return many
  if (mod10 === 1) return one
  if (mod10 >= 2 && mod10 <= 4) return few
  return many
}

export function searchEntries(manifest: Manifest, query: string) {
  const normalized = query.trim().toLocaleLowerCase('ru-RU')
  if (!normalized) return []
  const all = [...manifest.reviews, ...manifest.topics, ...manifest.glossary]
  return all.filter((entry) => {
    const reviewIds = isReviewEntry(entry) ? entry.paper_ids.join(' ') : ''
    return [entry.title, entry.summary, entry.tags.join(' '), reviewIds, entry.kind]
      .filter(Boolean)
      .join(' ')
      .toLocaleLowerCase('ru-RU')
      .includes(normalized)
  })
}

export function sectionOf(manifest: Manifest, entry: BaseEntry): Section {
  if (manifest.reviews.some((candidate) => entryPath(candidate) === entryPath(entry))) return 'reviews'
  if (manifest.topics.some((candidate) => entryPath(candidate) === entryPath(entry))) return 'topics'
  return 'glossary'
}

export async function saveLibraryOffline(manifest: Manifest, onProgress: (done: number, total: number) => void) {
  if (!('caches' in window)) throw new Error('Cache Storage не поддерживается этим браузером')
  const paths = new Set<string>(['data/manifest.json'])
  for (const entry of [...manifest.reviews, ...manifest.topics, ...manifest.glossary]) {
    const path = entryPath(entry)
    if (path) paths.add(path)
  }
  const cache = await caches.open(CONTENT_CACHE)
  let done = 0
  const total = paths.size
  onProgress(done, total)
  await Promise.all([...paths].map(async (path) => {
    const response = await fetch(assetUrl(path), { cache: 'reload' })
    if (!response.ok) throw new Error(`Не удалось сохранить ${path}`)
    await cache.put(assetUrl(path), response)
    done += 1
    onProgress(done, total)
  }))
  localStorage.setItem('cryptolib-offline-version', manifest.content_version)
}
