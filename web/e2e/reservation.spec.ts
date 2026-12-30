import { expect, test } from '@playwright/test';
import { getTodayInSeoul } from '@/features/reservation/date';
import { API_URL } from '../playwright.config';
import { daysLater, getSlot, openDate, submitForm } from './helpers';

const reservation = { room_id: 1, party_size: 2, name: '김철수', phone_number: '010-2222-2222' }

test('예약하면 시간표가 바로 바뀌고, 새로고침해도 남아 있다', async ({ page }) => {
  const date = daysLater(1)
  await openDate(page, date)

  await getSlot(page, 'A룸', '14:00', '예약 가능').click()
  await getSlot(page, 'A룸', '15:00', '예약 가능').click()
  await expect(page.getByText('14:00~16:00')).toBeVisible()
  await submitForm(page, { name: '홍길동', phone: '010-1111-1111' })

  await expect(page.getByText('예약했어요')).toBeVisible()
  await expect(getSlot(page, 'A룸', '14:00', '예약됨')).toBeDisabled()
  await expect(getSlot(page, 'A룸', '15:00', '예약됨')).toBeDisabled()
  await expect(getSlot(page, 'A룸', '16:00', '예약 가능')).toBeEnabled()
  await expect(page.getByText('방 미선택')).toBeVisible()

  await openDate(page, date)
  await expect(getSlot(page, 'A룸', '14:00', '예약됨')).toBeDisabled()
})

test('드래그로 연속된 시간을 선택하고, 날짜를 바꾸면 초기화된다', async ({ page }) => {
  await openDate(page, daysLater(2))

  await getSlot(page, 'B룸', '10:00', '예약 가능').hover()
  await page.mouse.down()
  await getSlot(page, 'B룸', '11:00', '예약 가능').hover()
  await getSlot(page, 'B룸', '12:00', '예약 가능').hover()
  await page.mouse.up()
  await expect(page.getByText('10:00~13:00')).toBeVisible()

  await page.getByLabel('날짜').fill(daysLater(3))
  await expect(page.getByText('방 미선택')).toBeVisible()
})

test('이름과 전화번호 형식이 틀리면 에러를 보여주고 예약하지 않는다', async ({ page }) => {
  let postCount = 0
  page.on('request', (request) => {
    if (request.method() === 'POST') postCount += 1
  })
  await openDate(page, daysLater(4))
  await getSlot(page, 'A룸', '10:00', '예약 가능').click()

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

  const other = await request.post(`${API_URL}/reservations`, {
    data: { ...reservation, reservation_date: date, hours: [14] },
  })
  expect(other.status()).toBe(201)

  await submitForm(page, { name: '홍길동', phone: '010-1111-1111' })
  await expect(page.getByText('이미 예약된 시간이에요.')).toBeVisible()
  await expect(getSlot(page, 'A룸', '14:00', '예약됨')).toBeDisabled()
  await expect(page.getByLabel('이름')).toHaveValue('홍길동') // 입력값은 유지
})

test('지난 날짜와 지난 시간은 선택할 수 없다', async ({ page }) => {
  const date = daysLater(6)
  await page.clock.setFixedTime(new Date(`${date}T15:00:00+09:00`))
  await openDate(page, date)

  await expect(page.getByLabel('날짜')).toHaveAttribute('min', getTodayInSeoul())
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
