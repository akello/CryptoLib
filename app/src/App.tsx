import { useCallback, useEffect, useMemo, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import {
  ArrowLeft, BookOpen, Check, ChevronRight, CloudOff, Download, ExternalLink,
  FileText, Library, LoaderCircle, Newspaper, RefreshCw, Search, SearchX, WifiOff,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  assetUrl, entryPath, formatDate, isReviewEntry, plural, saveLibraryOffline, searchEntries, sectionOf, stripFrontmatter,
  topicGroupOf, topicGroups, type TopicGroupFilter,
} from '@/lib/library'
import type { BaseEntry, Manifest, Review, Section } from '@/types/library'

const sections: { id: Section; label: string; shortLabel: string; icon: typeof Newspaper }[] = [
  { id: 'reviews', label: 'Обзоры и разборы', shortLabel: 'Обзоры', icon: Newspaper },
  { id: 'topics', label: 'Тематические конспекты', shortLabel: 'Темы', icon: FileText },
  { id: 'glossary', label: 'Глоссарий', shortLabel: 'Глоссарий', icon: BookOpen },
]

const markdownComponents = {
  a: ({ href, children }: { href?: string; children?: React.ReactNode }) => (
    <a href={href} target={href?.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{children}</a>
  ),
  table: ({ children, ...props }: React.ComponentPropsWithoutRef<'table'> & { node?: unknown }) => {
    delete props.node
    return (
      <div className="table-scroll" tabIndex={0}>
        <table {...props}>{children}</table>
      </div>
    )
  },
  span: ({ children, ...props }: React.ComponentPropsWithoutRef<'span'> & { node?: unknown }) => {
    delete props.node
    return props.className?.split(' ').includes('katex-display') ? (
      <span className="math-scroll" tabIndex={0}>
        <span {...props}>{children}</span>
      </span>
    ) : <span {...props}>{children}</span>
  },
}

const markdownRemarkPlugins = [remarkGfm, remarkMath]
const markdownRehypePlugins: NonNullable<React.ComponentProps<typeof ReactMarkdown>['rehypePlugins']> = [
  [rehypeKatex, { throwOnError: true, strict: 'warn', trust: false }],
]

function Navigation({ section, manifest, onChange, mobile = false }: {
  section: Section
  manifest: Manifest
  onChange: (section: Section) => void
  mobile?: boolean
}) {
  return (
    <nav aria-label="Разделы библиотеки" className={mobile ? 'mobile-nav' : 'space-y-1'}>
      {sections.map((item) => {
        const Icon = item.icon
        const active = section === item.id
        return (
          <button
            type="button"
            key={item.id}
            onClick={() => onChange(item.id)}
            aria-current={active ? 'page' : undefined}
            className={`nav-button ${mobile ? 'mobile-nav-button' : ''} ${active ? 'nav-button-active' : ''}`}
          >
            <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
            <span>{mobile ? item.shortLabel : item.label}</span>
            <span className="nav-count">{manifest.counts[item.id]}</span>
          </button>
        )
      })}
    </nav>
  )
}

function TopicGroupNavigation({ manifest, selected, onChange }: {
  manifest: Manifest
  selected: TopicGroupFilter
  onChange: (group: TopicGroupFilter) => void
}) {
  const groups: { id: TopicGroupFilter; label: string; count: number }[] = [
    { id: 'all', label: 'Все', count: manifest.topics.length },
    ...topicGroups.map((group) => ({
      ...group,
      count: manifest.topics.filter((entry) => topicGroupOf(entry) === group.id).length,
    })),
  ]
  return (
    <div className="topic-groups" role="group" aria-label="Группы конспектов">
      {groups.map((group) => (
        <button
          type="button"
          key={group.id}
          className={`topic-group-button ${selected === group.id ? 'topic-group-button-active' : ''}`}
          aria-pressed={selected === group.id}
          onClick={() => onChange(group.id)}
        >
          <span>{group.label}</span>
          <span className="topic-group-count">{group.count}</span>
        </button>
      ))}
    </div>
  )
}

function OfflineButton({ online, status, progress, onSave, mobile = false }: {
  online: boolean
  status: 'idle' | 'saving' | 'ready' | 'error'
  progress: { done: number; total: number }
  onSave: () => void
  mobile?: boolean
}) {
  const label = status === 'saving'
    ? `${progress.done}/${progress.total}`
    : status === 'ready'
      ? 'Всё офлайн'
      : status === 'error'
        ? 'Повторить'
        : 'Сохранить офлайн'
  return (
    <Button
      type="button"
      variant="outline"
      onClick={onSave}
      disabled={!online || status === 'saving' || status === 'ready'}
      className={`offline-button ${mobile ? 'mobile-offline-button' : ''}`}
      aria-label={label}
      title={!online ? 'Нет сети: ранее сохранённые материалы доступны' : 'Сохранить тексты и метаданные для чтения без сети'}
    >
      {status === 'saving' ? <LoaderCircle className="animate-spin" /> : status === 'ready' ? <Check /> : <Download />}
      <span>{label}</span>
    </Button>
  )
}

function EntryItem({ entry, manifest, selected, onSelect, fromSearch }: {
  entry: BaseEntry
  manifest: Manifest
  selected: boolean
  onSelect: (entry: BaseEntry) => void
  fromSearch: boolean
}) {
  const section = sectionOf(manifest, entry)
  const typeLabel = sections.find((item) => item.id === section)?.shortLabel
  const paperCount = isReviewEntry(entry) ? entry.paper_ids.length : 0
  return (
    <button type="button" className={`entry-item ${selected ? 'entry-item-selected' : ''}`} onClick={() => onSelect(entry)}>
      <span className="entry-meta-line">
        <span>{fromSearch ? typeLabel : formatDate(entry.date)}</span>
        {paperCount > 0 && <span>{paperCount} {plural(paperCount, 'работа', 'работы', 'работ')}</span>}
      </span>
      <span className="entry-title">{entry.title}</span>
      {entry.summary && <span className="entry-summary">{entry.summary}</span>}
      <span className="entry-footer">
        <span className="entry-tags">{entry.tags.slice(0, 2).map((tag) => <span key={tag}>#{tag}</span>)}</span>
        <ChevronRight size={17} aria-hidden="true" />
      </span>
    </button>
  )
}

function Reader({ selection, manifest, onBack, onRelated }: {
  selection: BaseEntry
  manifest: Manifest
  onBack: () => void
  onRelated: (entry: BaseEntry) => void
}) {
  const [review, setReview] = useState<Review | null>(null)
  const [markdown, setMarkdown] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const isReview = selection.kind === 'eprint-review'
  const path = entryPath(selection)

  useEffect(() => {
    let cancelled = false
    fetch(assetUrl(path))
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return isReview ? response.json() : response.text()
      })
      .then((data) => {
        if (cancelled) return
        if (isReview) setReview(data as Review)
        else setMarkdown(stripFrontmatter(data as string))
      })
      .catch(() => {
        if (!cancelled) setError('Материал не загрузился. Если вы офлайн, сначала сохраните его в библиотеке.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [path, isReview, attempt])

  const related = (selection.related ?? []).flatMap((relatedPath) => {
    const entry = [...manifest.topics, ...manifest.glossary, ...manifest.reviews]
      .find((candidate) => entryPath(candidate) === relatedPath)
    return entry ? [entry] : []
  })

  return (
    <article className="reader-shell">
      <div className="reader-topline">
        <button type="button" className="back-button lg:hidden" onClick={onBack}>
          <ArrowLeft size={18} /> К каталогу
        </button>
        <span className="reader-kind">{isReview ? 'Обзор ePrint' : selection.kind === 'review-document' ? 'Обзор / разбор' : selection.kind === 'topic' ? 'Конспект' : 'Глоссарий'}</span>
        {selection.artifacts.pdf && (
          <a className="pdf-link" href={assetUrl(selection.artifacts.pdf.path)} target="_blank" rel="noreferrer">
            PDF выпуска <ExternalLink size={14} />
          </a>
        )}
      </div>

      <header className="reader-header">
        <div className="reader-date">{formatDate(selection.date)}{review ? ` · ${review.period_label}` : ''}</div>
        <h1>{selection.title}</h1>
        {selection.summary && <p className="reader-summary">{selection.summary}</p>}
        <div className="reader-tags">
          {selection.tags.map((tag) => <Badge variant="secondary" key={tag}>{tag}</Badge>)}
        </div>
      </header>

      {loading && (
        <div className="reader-state" role="status"><LoaderCircle className="animate-spin" /> Загружаем материал…</div>
      )}
      {error && (
        <div className="reader-state reader-error" role="alert">
          <CloudOff />
          <p>{error}</p>
          <Button variant="outline" onClick={() => { setLoading(true); setError(''); setAttempt((value) => value + 1) }}><RefreshCw /> Повторить</Button>
        </div>
      )}

      {!loading && !error && review && (
        <div className="reader-content">
          <p className="review-intro">{review.intro}</p>
          <div className="basis-note">Основа разбора: {review.review_basis}.</div>
          {review.papers.map((paper) => (
            <section className="paper" key={paper.eprint_id}>
              <div className="paper-id">IACR ePrint {paper.eprint_id}</div>
              <h2>{paper.title}</h2>
              <p className="paper-original">{paper.paper_title}</p>
              <p className="paper-authors">{paper.authors.join(', ')}</p>
              <p className="paper-meta">{paper.meta}</p>
              <p>{paper.body}</p>
              <div className="paper-links">
                <a href={paper.url} target="_blank" rel="noreferrer">Страница статьи <ExternalLink /></a>
                <a href={paper.pdf_url} target="_blank" rel="noreferrer">Точная ссылка на PDF <ExternalLink /></a>
              </div>
            </section>
          ))}
          {review.updates.length > 0 && (
            <section className="review-appendix">
              <h2>Обновления ранее размещённых работ</h2>
              <p>Факт обновления сам по себе не показывает, изменился результат или исправлена редакция.</p>
              {review.updates.map((group) => (
                <div className="update-group" key={group.date}>
                  <h3>{group.date}</h3>
                  <ul>{group.items.map((item) => (
                    <li key={item.eprint_id}><a href={item.url} target="_blank" rel="noreferrer">{item.eprint_id} — {item.title}</a></li>
                  ))}</ul>
                </div>
              ))}
            </section>
          )}
          <section className="source-notes">
            <h2>Источники</h2>
            <ReactMarkdown remarkPlugins={markdownRemarkPlugins} rehypePlugins={markdownRehypePlugins} components={markdownComponents}>{review.source_notes}</ReactMarkdown>
          </section>
        </div>
      )}

      {!loading && !error && markdown && (
        <div className="reader-content markdown-body">
          <ReactMarkdown remarkPlugins={markdownRemarkPlugins} rehypePlugins={markdownRehypePlugins} components={markdownComponents}>{markdown}</ReactMarkdown>
        </div>
      )}

      {related.length > 0 && (
        <footer className="related-block">
          <h2>Связанные материалы</h2>
          {related.map((entry) => (
            <button type="button" key={entryPath(entry)} onClick={() => onRelated(entry)}>
              <span>{entry.title}</span><ChevronRight size={18} />
            </button>
          ))}
        </footer>
      )}
    </article>
  )
}

export default function App() {
  const [manifest, setManifest] = useState<Manifest | null>(null)
  const [manifestError, setManifestError] = useState('')
  const [manifestAttempt, setManifestAttempt] = useState(0)
  const [section, setSection] = useState<Section>('reviews')
  const [topicGroup, setTopicGroup] = useState<TopicGroupFilter>('all')
  const [selected, setSelected] = useState<BaseEntry | null>(null)
  const [query, setQuery] = useState('')
  const [online, setOnline] = useState(navigator.onLine)
  const [offlineStatus, setOfflineStatus] = useState<'idle' | 'saving' | 'ready' | 'error'>('idle')
  const [progress, setProgress] = useState({ done: 0, total: 0 })

  useEffect(() => {
    let cancelled = false
    fetch(assetUrl('data/manifest.json'), { cache: 'no-cache' })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json()
      })
      .then((data: Manifest) => {
        if (cancelled) return
        setManifest(data)
        const all = [...data.reviews, ...data.topics, ...data.glossary]
        setSelected((current) => {
          if (current) return all.find((entry) => entryPath(entry) === entryPath(current)) ?? null
          return window.matchMedia('(min-width: 1024px)').matches ? data.reviews[0] ?? null : null
        })
        const savedVersion = localStorage.getItem('cryptolib-offline-version')
        setOfflineStatus(savedVersion === data.content_version ? 'ready' : 'idle')
      })
      .catch(() => { if (!cancelled) setManifestError('Не удалось загрузить каталог. Проверьте соединение или откройте приложение после первоначального сохранения.') })
    return () => { cancelled = true }
  }, [manifestAttempt])

  useEffect(() => {
    const update = () => setOnline(navigator.onLine)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])

  const changeSection = useCallback((next: Section) => {
    if (!manifest) return
    setSection(next)
    setQuery('')
    const entries = next === 'topics' && topicGroup !== 'all'
      ? manifest.topics.filter((entry) => topicGroupOf(entry) === topicGroup)
      : manifest[next]
    setSelected(window.matchMedia('(min-width: 1024px)').matches ? entries[0] ?? null : null)
  }, [manifest, topicGroup])

  const changeTopicGroup = useCallback((group: TopicGroupFilter) => {
    setTopicGroup(group)
    if (!manifest || section !== 'topics') return
    const entries = group === 'all'
      ? manifest.topics
      : manifest.topics.filter((entry) => topicGroupOf(entry) === group)
    setQuery('')
    setSelected(window.matchMedia('(min-width: 1024px)').matches ? entries[0] ?? null : null)
  }, [manifest, section])

  const selectEntry = useCallback((entry: BaseEntry) => {
    if (!manifest) return
    setSection(sectionOf(manifest, entry))
    setSelected(entry)
    setQuery('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [manifest])

  const saveOffline = async () => {
    if (!manifest) return
    setOfflineStatus('saving')
    try {
      await saveLibraryOffline(manifest, (done, total) => setProgress({ done, total }))
      setOfflineStatus('ready')
    } catch {
      setOfflineStatus('error')
    }
  }

  const visibleEntries = useMemo(() => {
    if (!manifest) return []
    if (query.trim()) return searchEntries(manifest, query)
    if (section === 'topics' && topicGroup !== 'all') {
      return manifest.topics.filter((entry) => topicGroupOf(entry) === topicGroup)
    }
    return manifest[section]
  }, [manifest, query, section, topicGroup])

  if (manifestError && !manifest) {
    return (
      <main className="fatal-state">
        <WifiOff size={32} />
        <h1>Каталог недоступен</h1>
        <p>{manifestError}</p>
        <Button onClick={() => setManifestAttempt((value) => value + 1)}><RefreshCw /> Повторить загрузку</Button>
      </main>
    )
  }

  if (!manifest) {
    return <main className="fatal-state" role="status"><LoaderCircle size={32} className="animate-spin" /><p>Открываем библиотеку…</p></main>
  }

  return (
    <div className="app-shell">
      <aside className="desktop-sidebar">
        <a className="brand" href="./" aria-label="CryptoLib — на главную">
          <span className="brand-mark">C/</span>
          <span><strong>CryptoLib</strong><small>библиотека по криптографии</small></span>
        </a>
        <div className="sidebar-label"><Library size={15} /> Библиотека</div>
        <Navigation section={section} manifest={manifest} onChange={changeSection} />
        <div className="sidebar-bottom">
          <div className="offline-copy">
            <strong>Чтение без сети</strong>
            <span>Тексты, обзоры и глоссарий останутся на этом устройстве.</span>
          </div>
          <OfflineButton online={online} status={offlineStatus} progress={progress} onSave={saveOffline} />
          {offlineStatus === 'error' && <p className="offline-error">Не всё сохранилось. Проверьте сеть и повторите.</p>}
          <div className="version-line">Контент · {manifest.content_version.slice(0, 8)}</div>
        </div>
      </aside>

      <div className="mobile-header lg:hidden">
        <div className="mobile-header-top">
          <a className="brand" href="./"><span className="brand-mark">C/</span><strong>CryptoLib</strong></a>
          <OfflineButton mobile online={online} status={offlineStatus} progress={progress} onSave={saveOffline} />
        </div>
        <Navigation mobile section={section} manifest={manifest} onChange={changeSection} />
      </div>

      <main className="library-main">
        {!online && <div className="offline-banner"><WifiOff size={15} /> Офлайн-режим: показаны доступные сохранённые материалы</div>}
        <section className={`catalog-panel ${selected ? 'hidden lg:flex' : 'flex'}`} aria-label="Каталог материалов">
          <div className="catalog-header">
            <div className="catalog-heading">
              <div>
                <h2>{query ? 'Поиск по библиотеке' : sections.find((item) => item.id === section)?.label}</h2>
                <p>{visibleEntries.length} {query ? plural(visibleEntries.length, 'совпадение', 'совпадения', 'совпадений') : plural(visibleEntries.length, 'материал', 'материала', 'материалов')}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setManifestAttempt((value) => value + 1)} title="Обновить каталог" aria-label="Обновить каталог">
                <RefreshCw />
              </Button>
            </div>
            <label className="search-field">
              <span className="sr-only">Поиск по всей библиотеке</span>
              <Search size={18} aria-hidden="true" />
              <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Название, тема или ePrint ID" />
            </label>
            {section === 'topics' && !query.trim() && (
              <TopicGroupNavigation manifest={manifest} selected={topicGroup} onChange={changeTopicGroup} />
            )}
          </div>
          <div className="catalog-list">
            {visibleEntries.map((entry) => (
              <EntryItem
                key={entryPath(entry)}
                entry={entry}
                manifest={manifest}
                selected={selected ? entryPath(selected) === entryPath(entry) : false}
                onSelect={selectEntry}
                fromSearch={Boolean(query.trim())}
              />
            ))}
            {visibleEntries.length === 0 && (
              <div className="empty-state">
                <SearchX size={28} />
                <h3>Ничего не найдено</h3>
                <p>Попробуйте другой термин или вернитесь к полному каталогу.</p>
                {query && <Button variant="outline" onClick={() => setQuery('')}>Сбросить поиск</Button>}
              </div>
            )}
          </div>
          <div className="catalog-note">Ручные конспекты и обзоры хранятся вместе, но пополняются независимо.</div>
        </section>

        {selected ? (
          <Reader key={entryPath(selected)} selection={selected} manifest={manifest} onBack={() => setSelected(null)} onRelated={selectEntry} />
        ) : (
          <div className="reader-placeholder hidden lg:flex">
            <BookOpen size={34} strokeWidth={1.3} />
            <h2>Выберите материал</h2>
            <p>Обзор, конспект или термин откроется здесь.</p>
          </div>
        )}
      </main>
    </div>
  )
}
