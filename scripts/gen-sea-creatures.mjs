// Builds src/data/sea-creatures.json: each sea creature's picture, the lead
// photo of its Wikipedia article. Run with: node scripts/gen-sea-creatures.mjs
import { readFileSync, writeFileSync } from 'node:fs'

const source = readFileSync('src/games/sea-creatures/creatures.ts', 'utf8')
const entries = [...source.matchAll(/c\((['"])(.+?)\1, (['"])(.+?)\3/g)].map((m) => ({ name: m[2], article: m[4] }))
const slug = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** Fetches JSON, waiting and trying again while Wikipedia says to slow down. */
async function getJson(url, wait = 5000) {
  const res = await fetch(url, { headers: { 'User-Agent': 'quiz-app-build/1.0' } })
  if (res.status === 429 && wait < 120000) {
    await new Promise((r) => setTimeout(r, wait))
    return getJson(url, wait * 2)
  }
  return res.json()
}

/** Each article's lead picture, 400px wide, asked for 50 articles at a time. Only freely licensed pictures come back. */
async function leadPictures(articles) {
  const found = new Map()
  for (let i = 0; i < articles.length; i += 50) {
    const titles = articles.slice(i, i + 50).join('|')
    const url = `https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pithumbsize=400&redirects=1&format=json&formatversion=2&titles=${encodeURIComponent(titles)}`
    const { query } = await getJson(url)
    const back = new Map([...(query.normalized ?? []), ...(query.redirects ?? [])].map((r) => [r.to, r.from]))
    for (const page of query.pages) {
      let title = page.title
      while (back.has(title)) title = back.get(title)
      if (page.thumbnail) found.set(title, page.thumbnail.source)
    }
  }
  return found
}

const found = await leadPictures(entries.map((e) => e.article.replace(/_/g, ' ')))
const pictures = {}
for (const { name, article } of entries) {
  const picture = found.get(article.replace(/_/g, ' '))
  if (picture) pictures[slug(name)] = picture
  else console.warn('No picture for', name)
}
writeFileSync('src/data/sea-creatures.json', JSON.stringify(pictures, null, 2) + '\n')
console.log(Object.keys(pictures).length, 'of', entries.length, 'pictures')
