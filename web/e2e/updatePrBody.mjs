// PR 본문에서 E2E 결과 부분만 바꾼다. 직접 쓴 내용은 그대로 둔다.
// 사용법: node updatePrBody.mjs <현재 본문> <summary.md> <이미지 주소>
import { readFileSync } from 'node:fs'

const START = '<!-- e2e:start -->'
const END = '<!-- e2e:end -->'

const [bodyPath, summaryPath, imageBaseUrl] = process.argv.slice(2)
const body = readFileSync(bodyPath, 'utf8').trimEnd()
const summary = readFileSync(summaryPath, 'utf8').replaceAll('IMAGE_BASE_URL', imageBaseUrl).trim()
const section = `${START}\n${summary}\n${END}`

const start = body.indexOf(START)
const end = body.indexOf(END, start)

process.stdout.write(
  start === -1 || end === -1
    ? `${body}\n\n${section}\n`
    : `${body.slice(0, start)}${section}${body.slice(end + END.length)}\n`
)
