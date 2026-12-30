// Playwright 결과를 PR 본문에 넣을 마크다운(evidence/summary.md)과 스크린샷으로 정리한다
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const RESULT_PATH = 'test-results/results.json'
const OUTPUT_DIR = 'evidence'
const { REPORT_URL, RUN_URL, COMMIT_SHA } = process.env

const collectSpecs = (suite) => [...(suite.specs ?? []), ...(suite.suites ?? []).flatMap(collectSpecs)]
const report = existsSync(RESULT_PATH) ? JSON.parse(readFileSync(RESULT_PATH, 'utf8')) : null
const specs = report ? collectSpecs(report) : []
const getResults = (spec) => spec.tests.flatMap((t) => t.results)

mkdirSync(OUTPUT_DIR, { recursive: true })
const lines = ['#### E2E 테스트 결과', '']

if (specs.length === 0) {
  lines.push('❌ 테스트를 실행하지 못했어요. 실행 로그를 확인해주세요.', '')
} else {
  const passed = specs.filter((spec) => spec.ok).length
  lines.push(`${passed === specs.length ? '✅' : '❌'} **${specs.length}개 중 ${passed}개 통과**`, '', '| 결과 | 테스트 | 시간 |', '|---|---|---|')
  for (const spec of specs) {
    const duration = getResults(spec).reduce((sum, r) => sum + r.duration, 0)
    lines.push(`| ${spec.ok ? '✅' : '❌'} | ${spec.title.replaceAll('|', '\\|')} | ${(duration / 1000).toFixed(1)}초 |`)
  }
  lines.push('', '#### 화면', '')

  let imageNumber = 0
  for (const spec of specs) {
    const screenshots = getResults(spec).flatMap((r) => r.attachments).filter((a) => a.name === 'screenshot' && a.path)
    for (const { path } of screenshots) {
      imageNumber += 1
      copyFileSync(path, `${OUTPUT_DIR}/${imageNumber}.png`)
      // IMAGE_BASE_URL은 스크린샷을 올린 뒤 updatePrBody.mjs가 실제 주소로 바꾼다
      lines.push(`**${spec.ok ? '✅' : '❌'} ${spec.title}**`, '', `<img src="IMAGE_BASE_URL/${imageNumber}.png" width="700">`, '')
    }
  }
}

if (REPORT_URL) lines.push(`📎 [영상 포함 전체 리포트 다운로드](${REPORT_URL}) (압축을 풀고 \`index.html\` 열기, 30일 보관)`, '')
if (RUN_URL) lines.push(`[실행 로그](${RUN_URL}) · 커밋 ${COMMIT_SHA ?? ''}`)

writeFileSync(`${OUTPUT_DIR}/summary.md`, lines.join('\n') + '\n')
