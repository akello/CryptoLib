import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import { copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { extname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const appRoot = fileURLToPath(new URL('../', import.meta.url))
const root = fileURLToPath(new URL('../../', import.meta.url))
const sourceDirectories = ['content/reviews', 'content/topics', 'content/glossary']
const androidReader = join(root, 'android/app/src/main/assets/reader')

async function markdownFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const nested = await Promise.all(entries.map(async (entry) => {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) return markdownFiles(path)
    return entry.isFile() && extname(entry.name) === '.md' && entry.name !== 'index.md' ? [path] : []
  }))
  return nested.flat()
}

function documentBody(source) {
  return source
    .replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '')
    .replace(/^\s*#\s+.*\r?\n/, '')
    .trim()
}

function isPublished(source) {
  if (!source.startsWith('---\n') && !source.startsWith('---\r\n')) return true
  const frontmatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/)?.[1] ?? ''
  return !/^status:\s*["']?draft["']?\s*$/m.test(frontmatter)
}

async function copyTypography(packageName, outputName) {
  const packageDirectory = join(appRoot, 'node_modules', packageName)
  const stylesheet = await readFile(join(packageDirectory, 'index.css'), 'utf8')
  const files = [...stylesheet.matchAll(/\.\/files\/([^\s)]+\.woff2)/g)].map((match) => match[1])
  await Promise.all(files.map((file) => copyFile(
    join(packageDirectory, 'files', file),
    join(androidReader, file),
  )))
  await writeFile(join(androidReader, outputName), stylesheet.replaceAll('./files/', './'), 'utf8')
}

const files = (await Promise.all(sourceDirectories.map((directory) => markdownFiles(join(root, directory))))).flat()
let rendered = 0
for (const path of files) {
  const source = await readFile(path, 'utf8')
  if (!isPublished(source)) continue
  const html = renderToStaticMarkup(createElement(ReactMarkdown, {
    remarkPlugins: [remarkGfm, remarkMath],
    rehypePlugins: [[rehypeKatex, { throwOnError: true, strict: 'warn', trust: false }]],
    components: {
      table: ({ children }) => createElement('div', { className: 'table-scroll', tabIndex: 0 },
        createElement('table', null, children)),
      span: ({ children, ...props }) => {
        delete props.node
        return props.className?.split(' ').includes('katex-display')
          ? createElement('span', { className: 'math-scroll', tabIndex: 0 },
            createElement('span', props, children))
          : createElement('span', props, children)
      },
    },
  }, documentBody(source)))
  if (/<(?:script|iframe|object|embed)\b/i.test(html) || /\son[a-z]+\s*=/i.test(html)) {
    throw new Error(`Unsafe HTML generated from ${relative(root, path)}`)
  }
  if (/class="katex-error"/.test(html)) {
    throw new Error(`KaTeX error generated from ${relative(root, path)}`)
  }
  if (/\snode="\[object Object\]"/.test(html)) {
    throw new Error(`Renderer metadata leaked into ${relative(root, path)}`)
  }
  const output = path.replace(/\.md$/, '.html')
  await writeFile(output, `${html}\n`, 'utf8')
  rendered += 1
}

await mkdir(join(androidReader, 'fonts'), { recursive: true })
await copyFile(join(appRoot, 'node_modules/katex/dist/katex.min.css'), join(androidReader, 'katex.min.css'))
const katexFonts = join(appRoot, 'node_modules/katex/dist/fonts')
await Promise.all((await readdir(katexFonts)).map(async (file) => {
  if (/\.(?:woff2|woff|ttf)$/.test(file)) {
    await copyFile(join(katexFonts, file), join(androidReader, 'fonts', file))
  }
}))
await copyTypography('@fontsource-variable/literata', 'literata.css')
await copyTypography('@fontsource-variable/manrope', 'manrope.css')

console.log(`Rendered ${rendered} Markdown documents with KaTeX`)
console.log(`Synced offline reader assets to ${relative(root, androidReader)}`)
