import { expect, test } from '@playwright/test';
import { formatDate, getTodayInSeoul } from '@/features/reservation/date';
import { API_URL } from '../playwright.config';
import { daysLater, getDay, getSlot, goToUserInfo, openDate, selectDate, selectRoom, showMonth, submitForm } from './helpers';

const reservation = { room_id: 1, party_size: 2, name: '김철수', phone_number: '010-2222-2222' }

test('예약하면 완료 화면을 보여주고 시간표에 반영되며, 새로고침해도 남아 있다', async ({ page }) => {
  const date = daysLater(1)
  await openDate(page, date)

  await getSlot(page, 'A룸', '14:00', '예약 가능').click()
  await getSlot(page, 'A룸', '15:00', '예약 가능').click()
  await expect(page.getByText('14:00~16:00')).toBeVisible()
  await goToUserInfo(page)
  await submitForm(page, { name: '홍길동', phone: '010-1111-1111' })

  await expect(page.getByText('예약했어요')).toBeVisible()
  await expect(page.getByText('A룸')).toBeVisible()
  await expect(page.getByText(formatDate(date))).toBeVisible()
  await expect(page.getByText('14:00~16:00')).toBeVisible()

  await page.getByRole('button', { name: '새로 예약하기' }).click()
  await expect(getDay(page, date)).toBeChecked() // 컨텍스트의 날짜는 유지
  await selectDate(page, date)
  await expect(getSlot(page, 'A룸', '14:00', '예약됨')).toBeDisabled()
  await expect(getSlot(page, 'A룸', '15:00', '예약됨')).toBeDisabled()
  await expect(getSlot(page, 'A룸', '16:00', '예약 가능')).toBeEnabled()
  await expect(page.getByText('이용할 시간을 모두 선택해주세요')).toBeVisible()

  await openDate(page, date)
  await expect(getSlot(page, 'A룸', '14:00', '예약됨')).toBeDisabled()
})

test('드래그로 연속된 시간을 선택하고, 날짜를 바꾸면 초기화된다', async ({ page }) => {
  await openDate(page, daysLater(2))
  await selectRoom(page, 'B룸')

  await getSlot(page, 'B룸', '10:00', '예약 가능').hover()
  await page.mouse.down()
  await getSlot(page, 'B룸', '11:00', '예약 가능').hover()
  await getSlot(page, 'B룸', '12:00', '예약 가능').hover()
  await page.mouse.up()
  await expect(page.getByText('10:00~13:00')).toBeVisible()

  await page.goBack()
  await selectDate(page, daysLater(3))
  await expect(page.getByText('이용할 시간을 모두 선택해주세요')).toBeVisible()
})

test('인원을 고르면 정원이 모자란 방은 막고, 고른 인원으로 예약한다', async ({ page }) => {
  const date = daysLater(8)
  await page.goto('/')
  for (let i = 0; i < 3; i += 1) await page.getByRole('button', { name: '인원 늘리기' }).click()
  await expect(page.getByText('5명', { exact: true })).toBeVisible()
  await selectDate(page, date)

  await expect(page.getByRole('radio', { name: 'A룸' })).toBeDisabled() // 최대 4명
  await expect(getSlot(page, 'B룸', '14:00', '예약 가능')).toBeEnabled()

  // 돌아가도 고른 값이 남아 있고, 오늘부터 다시 고를 수 있다
  await page.goBack()
  await expect(page.getByText('5명', { exact: true })).toBeVisible()
  await expect(getDay(page, date)).toBeChecked()
  await showMonth(page, getTodayInSeoul())
  await expect(getDay(page, getTodayInSeoul())).toBeEnabled()
  await selectDate(page, date)

  await getSlot(page, 'B룸', '14:00', '예약 가능').click()
  await goToUserInfo(page)
  await submitForm(page, { name: '홍길동', phone: '010-1111-1111' })
  await expect(page.getByText('예약했어요')).toBeVisible()
  await expect(page.getByText('홍길동')).toBeVisible()
  await expect(page.getByText('5명', { exact: true })).toBeVisible()
})

test('브라우저 뒤로가기로 이전 단계에 돌아가고, 앞으로가기로 다시 온다', async ({ page }) => {
  const date = daysLater(9)
  await openDate(page, date)
  await expect(page).toHaveURL(/step=time/)

  await page.goBack()
  await expect(page.getByRole('heading', { name: '인원과 날짜를 골라주세요' })).toBeVisible()
  await expect(getDay(page, date)).toBeChecked()

  await page.goForward()
  await expect(page.getByRole('region', { name: '시간표' })).toBeVisible()
  await expect(page.getByText(formatDate(date))).toBeVisible() // 고른 날짜 그대로
})

test('정보 입력에서 뒤로가면 고른 시간이 남아 있고, 날짜를 바꾸면 비워진다', async ({ page }) => {
  await openDate(page, daysLater(12))
  await selectRoom(page, 'B룸')
  await getSlot(page, 'B룸', '10:00', '예약 가능').click()
  await getSlot(page, 'B룸', '11:00', '예약 가능').click()
  await goToUserInfo(page)

  await page.goBack()
  await expect(getSlot(page, 'B룸', '10:00', '선택')).toBeVisible()
  await expect(getSlot(page, 'B룸', '11:00', '선택')).toBeVisible()
  await expect(page.getByText('10:00~12:00')).toBeVisible()

  await page.goBack()
  await selectDate(page, daysLater(13))
  await expect(page.getByText('이용할 시간을 모두 선택해주세요')).toBeVisible()
})

test('예약을 마치고 뒤로가면 제출 화면이 아니라 시간 선택으로 간다', async ({ page }) => {
  await openDate(page, daysLater(10))
  await getSlot(page, 'A룸', '14:00', '예약 가능').click()
  await goToUserInfo(page)
  await submitForm(page, { name: '홍길동', phone: '010-1111-1111' })
  await expect(page.getByText('예약했어요')).toBeVisible()

  await page.goBack()
  await expect(getSlot(page, 'A룸', '14:00', '예약됨')).toBeDisabled()
  await expect(page.getByText('이용할 시간을 모두 선택해주세요')).toBeVisible() // 예약한 시간은 다시 선택되지 않음

  // 새로고침하면 예약 내용이 없으므로, 앞으로가도 빈 완료 화면을 보여주지 않는다
  await page.reload()
  await page.goForward()
  await expect(page).toHaveURL(/step=date/)
  await expect(page.getByRole('heading', { name: '인원과 날짜를 골라주세요' })).toBeVisible()
})

test('시간 선택에서 새로고침하면 날짜 선택부터 다시 시작한다', async ({ page }) => {
  await openDate(page, daysLater(11))

  await page.reload()
  await expect(page).toHaveURL(/step=date/)
  await expect(page.getByRole('heading', { name: '인원과 날짜를 골라주세요' })).toBeVisible()
})

test('다른 방으로 바꾸면 고른 시간이 비워진다', async ({ page }) => {
  await openDate(page, daysLater(14))
  await getSlot(page, 'A룸', '10:00', '예약 가능').click()
  await expect(page.getByText('A룸 10:00~11:00')).toBeVisible()

  await selectRoom(page, 'B룸')
  await expect(getSlot(page, 'B룸', '10:00', '예약 가능')).toBeEnabled()
  await expect(page.getByRole('button', { name: '다음', exact: true })).toBeDisabled()
})

test('작은 화면에서도 스크롤 없이 보이고, 하단 버튼 위치가 단계마다 같다', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 560 }) // 주소창을 뺀 작은 폰의 높이
  await page.goto('/')
  const buttonBottoms: number[] = []

  const checkLayout = async (buttonName: string) => {
    const button = page.getByRole('button', { name: buttonName, exact: true })
    await expect(button).toBeInViewport({ ratio: 1 })
    const box = await button.boundingBox()
    buttonBottoms.push(box!.y + box!.height)

    const overflow = await page.evaluate(() => {
      const root = document.documentElement
      const body = document.querySelector('.step-body')!
      return [root.scrollHeight - root.clientHeight, root.scrollWidth - root.clientWidth, body.scrollHeight - body.clientHeight]
    })
    expect(overflow).toEqual([0, 0, 0])
  }

  await checkLayout('다음')
  await selectDate(page, daysLater(15))
  await getSlot(page, 'A룸', '14:00', '예약 가능').click()
  await checkLayout('다음')
  await goToUserInfo(page)
  await checkLayout('예약하기')
  await submitForm(page, { name: '홍길동', phone: '010-1111-1111' })
  await expect(page.getByText('예약했어요')).toBeVisible()
  await checkLayout('새로 예약하기')

  expect(new Set(buttonBottoms).size).toBe(1)
})

test('이름과 전화번호 형식이 틀리면 에러를 보여주고 예약하지 않는다', async ({ page }) => {
  let postCount = 0
  page.on('request', (request) => {
    if (request.method() === 'POST') postCount += 1
  })
  await openDate(page, daysLater(4))
  await getSlot(page, 'A룸', '10:00', '예약 가능').click()

  await goToUserInfo(page)
  await submitForm(page, { name: '', phone: '' })
  await expect(page.getByText('이름을 입력해주세요')).toBeVisible()
  await expect(page.getByText('전화번호를 입력해주세요')).toBeVisible()

  await submitForm(page, { name: '홍길동1', phone: '02-123-4567' })
  await expect(page.getByText('이름은 한글이나 영문으로 2자 이상 입력해주세요')).toBeVisible()
  await expect(page.getByText('전화번호는 010-1234-5678 형식으로 입력해주세요')).toBeVisible()

  expect(postCount).toBe(0)
})

test('다른 사람이 먼저 예약했으면 안내하고 시간표를 갱신한다', async ({ page, request }) => {
  const date = daysLater(5)
  await openDate(page, date)
  await getSlot(page, 'A룸', '14:00', '예약 가능').click()

  await goToUserInfo(page)

  const other = await request.post(`${API_URL}/reservations`, {
    data: { ...reservation, reservation_date: date, hours: [14] },
  })
  expect(other.status()).toBe(201)

  await submitForm(page, { name: '홍길동', phone: '010-1111-1111' })
  await expect(page.getByText('이미 예약된 시간이에요.')).toBeVisible()
  await expect(page.getByLabel('이름')).toHaveValue('홍길동') // 입력값은 유지

  await page.getByRole('button', { name: '시간 다시 선택하기' }).click()
  await expect(getSlot(page, 'A룸', '14:00', '예약됨')).toBeDisabled()
  await expect(page.getByText('이용할 시간을 모두 선택해주세요')).toBeVisible()
})

test('달력에서 지난 날짜는 고를 수 없고, 다음 달로 넘겨도 고른 날짜는 그대로다', async ({ page }) => {
  await page.goto('/')
  const today = getTodayInSeoul()
  await expect(getDay(page, today)).toBeChecked()
  await expect(page.getByRole('button', { name: '이전 달' })).toBeDisabled()

  const yesterday = daysLater(-1)
  // 오늘이 1일이면 어제는 지난달이라 달력에 없음
  if (yesterday.slice(0, 7) === today.slice(0, 7)) await expect(getDay(page, yesterday)).toBeDisabled()

  await showMonth(page, daysLater(40))
  await showMonth(page, today)
  await expect(getDay(page, today)).toBeChecked()
})

test('지난 시간은 선택할 수 없다', async ({ page }) => {
  const date = daysLater(6)
  await page.clock.setFixedTime(new Date(`${date}T15:00:00+09:00`))
  await page.goto('/')
  await selectDate(page, date)

  await expect(getSlot(page, 'A룸', '14:00', '지난 시간')).toBeDisabled()
  await expect(getSlot(page, 'A룸', '15:00', '지난 시간')).toBeDisabled()
  await expect(getSlot(page, 'A룸', '16:00', '예약 가능')).toBeEnabled()
})

test('API: 같은 시간에 20명이 동시에 예약해도 한 명만 성공한다', async ({ request }) => {
  const responses = await Promise.all(Array.from({ length: 20 }, () =>
    request.post(`${API_URL}/reservations`, {
      data: { ...reservation, reservation_date: daysLater(7), hours: [14, 15] },
    })
  ))
  const statuses = responses.map((response) => response.status())

  expect(statuses.filter((status) => status === 201)).toHaveLength(1)
  expect(statuses.filter((status) => status === 409)).toHaveLength(19)
})

test('API: 지난 날짜의 예약은 거절한다', async ({ request }) => {
  const response = await request.post(`${API_URL}/reservations`, {
    data: { ...reservation, reservation_date: daysLater(-1), hours: [14] },
  })

  expect(response.status()).toBe(400)
  expect(await response.json()).toEqual({ message: '지난 시간은 예약할 수 없어요' })
})
