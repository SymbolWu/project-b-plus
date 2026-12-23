// Markdown 是目录源文件。只替换离线页中的 JSON，保留页面样式与交互。
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const dir = new URL('.', import.meta.url)
const read = name => readFileSync(new URL(name, dir), 'utf8')
const domains = []
const ids = new Set()
for (const file of readdirSync(dir).filter(f => /^[a-j]-.*\.md$/.test(f)).sort()) {
  const [header, ...parts] = read(file).split(/^## /m)
  const [, code, name] = header.match(/^# ([A-J]) · (.+)$/m)
  const topics = parts.map(part => {
    const [, id, title] = part.match(/^([A-J]\d{2})\n\n### (.+)$/m)
    assert(id.startsWith(code) && !ids.has(id), id)
    ids.add(id)
    const rows = part.split('\n').filter(line => /^\| (?!子类 \||---)/.test(line)).map(line => {
      const [label, ...levels] = line.slice(1, -1).split('|').map(s => s.trim())
      assert(label && levels.length === 3 && levels.every(Boolean), line)
      return [label, ...levels.map(s => s === '—' ? [] : s.split('、'))]
    })
    const links = part.split('关联 · ')[1].match(/(?<=\[)[A-J]\d{2}/g)
    assert(rows.length && links.length, id)
    return {id, title, rows, links}
  })
  assert(topics.length, file)
  domains.push({code, name, topics})
}
const home = read('README.md')
const paths = [...home.matchAll(/^\| ([^|]+) \| (.* → .*) \|$/gm)].map(([, name, line]) =>
  [name, line.match(/(?<=\[)[A-J]\d{2}/g)])
assert(domains.length === 10 && paths.length)
for (const {topics} of domains) {
  for (const {id, title, links} of topics) {
    assert(home.includes('[' + id + ' ' + title + ']'), id + ' missing in README')
    for (const target of links) assert(ids.has(target), target)
  }
}
for (const [, links] of paths) for (const target of links) assert(ids.has(target), target)
const html = read('index.html')
const block = /(<script id="atlas" type="application\/json">)[\s\S]*?(<\/script>)/
assert(block.test(html))
const data = JSON.stringify({domains, paths}).replaceAll('<', '\\u003c')
const output = html.replace(block, (_, start, end) => start + data + end)
if (output !== html) writeFileSync(new URL('index.html', dir), output)
const rows = domains.flatMap(d => d.topics.flatMap(t => t.rows))
console.log(domains.length, '大类', ids.size, '专题', rows.length, '子类',
  [1,2,3].map(i => rows.flatMap(r => r[i]).length), '分级条目')
