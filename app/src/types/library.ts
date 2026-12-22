export type Section = 'reviews' | 'topics' | 'glossary'

export interface Artifact {
  path: string
  size_bytes: number
  sha256: string
}

export interface BaseEntry {
  kind: string
  title: string
  status: string
  date: string | null
  summary?: string
  tags: string[]
  related?: string[]
  group?: string
  artifacts: Partial<Record<'json' | 'md' | 'html' | 'pdf', Artifact>>
}

export interface ReviewEntry extends BaseEntry {
  kind: 'eprint-review' | 'review-document'
  date: string | null
  period?: { start: string; end: string }
  paper_ids: string[]
}

export interface Manifest {
  schema_version: number
  generated_at: string
  content_version: string
  counts: { reviews: number; papers: number; topics: number; glossary: number }
  reviews: ReviewEntry[]
  topics: BaseEntry[]
  glossary: BaseEntry[]
}

export interface ReviewPaper {
  eprint_id: string
  title: string
  paper_title: string
  url: string
  pdf_url: string
  meta: string
  authors: string[]
  body: string
}

export interface Review {
  title: string
  period_label: string
  intro: string
  tags: string[]
  review_basis: string
  papers: ReviewPaper[]
  updates: { date: string; items: { eprint_id: string; title: string; url: string }[] }[]
  source_notes: string
}

export interface LibrarySelection {
  section: Section
  entry: BaseEntry
}
