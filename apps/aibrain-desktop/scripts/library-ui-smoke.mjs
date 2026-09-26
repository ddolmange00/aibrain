import { chromium } from 'playwright-core'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
const output = process.argv[2]
if (!output) throw new Error('Pass an evidence directory')
await mkdir(output, { recursive: true })
const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true })
const errors = []
const context = await browser.newContext({ viewport: { width: 1697, height: 927 }, locale: 'ko-KR' })
const page = await context.newPage()
page.on('pageerror', error => errors.push(error.message))
const report = {}
try {
  await page.goto('http://127.0.0.1:9110/#/library', { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: /문서집 열기/ }).first().waitFor({ timeout: 30000 })
  report.binders = await page.locator('.binder').count()
  await page.evaluate(() => document.fonts.ready)
  report.databaseBrand = await page.getByRole('button', { name: 'DATABASE 서재 홈' }).count()
  report.retiredMenus = await page.getByRole('button', { name: /^(팀 인텔리전스|지식 지도)$/ }).count()
  report.heroRemoved = await page.getByText('흩어진 기록을,', { exact: false }).count() === 0
  await page.keyboard.press('Control+k')
  report.keyboardSearch = await page.getByRole('textbox', { name: '전체 문서 검색', exact: true }).evaluate(el => el === document.activeElement)
  await page.getByRole('heading', { name: '나의 서재', exact: true }).click()
  await page.getByRole('button', { name: '새 문서 추가' }).click()
  await page.getByText('새 자료 등록', { exact: true }).waitFor()
  report.addDocumentRoute = page.url().endsWith('#/queue')
  await page.getByRole('button', { name: '나의 서재', exact: true }).click()
  await page.locator('.binder').first().waitFor()
  await page.getByLabel('문서집 정렬', { exact: true }).selectOption('title')
  report.sortChoice = await page.getByLabel('문서집 정렬', { exact: true }).inputValue()
  await page.getByLabel('문서집 정렬', { exact: true }).selectOption('recent')

  report.desktopOverflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
  await page.screenshot({ path: path.join(output, 'library-desktop.png'), fullPage: false })
  await page.locator('.binder').first().hover()
  await page.waitForTimeout(350)
  await page.screenshot({ path: path.join(output, 'library-hover.png') })
  await page.locator('.binder').first().click()
  await page.getByRole('dialog').waitFor()
  await page.screenshot({ path: path.join(output, 'library-collection.png') })
  await page.locator('.collection-list > button').first().click()
  await page.locator('.markdown-reader').waitFor()
  report.documentLength = (await page.locator('.markdown-reader').innerText()).length
  await page.screenshot({ path: path.join(output, 'library-reader.png') })
  await page.getByRole('button', { name: '파일 원문', exact: true }).click()
  report.rawMode = await page.locator('.reader-raw').isVisible()
  await page.getByRole('button', { name: '읽기 화면', exact: true }).click()
  await page.keyboard.press('Escape')
  await page.getByRole('dialog').waitFor()
  await page.getByRole('button', { name: '문서집 닫기' }).click()
  await page.getByRole('button', { name: '관리실', exact: true }).click()
  await page.getByRole('heading', { name: '공통 원칙과 연결부' }).waitFor()
  report.capParseError = await page.getByText('상한 파싱 실패', { exact: true }).count()
  await page.screenshot({ path: path.join(output, 'library-management.png') })
  await page.getByRole('button', { name: '스킬', exact: true }).click()
  await page.getByRole('heading', { name: /스킬 데크/ }).waitFor()
  report.skillRows = await page.locator('.ops-skill-list > li').count()
  await page.getByRole('button', { name: '연결 도구', exact: true }).click()
  await page.getByRole('heading', { name: /연결 도구 기록/ }).waitFor()
  report.connectionCatalog = true
  await page.getByRole('button', { name: '나의 서재', exact: true }).click()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.screenshot({ path: path.join(output, 'library-mobile.png') })
  report.mobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
  await page.locator('.binder').first().click()
  await page.screenshot({ path: path.join(output, 'library-mobile-collection.png') })
  report.reducedMotionDuration = await page.locator('.collection-dialog').evaluate(el => getComputedStyle(el).animationDuration)
  report.errors = errors
  await writeFile(path.join(output, 'browser-report.json'), JSON.stringify(report, null, 2))
  console.log(JSON.stringify(report))
  if (errors.length || report.desktopOverflow || report.mobileOverflow || report.capParseError || report.documentLength < 10 || !report.databaseBrand || report.retiredMenus || !report.heroRemoved || !report.keyboardSearch || !report.addDocumentRoute) process.exitCode = 1
} finally { await browser.close() }
