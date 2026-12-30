import { expect, Page } from '@playwright/test';
import { addDays, format, parseISO } from 'date-fns';
import { formatDate, getTodayInSeoul } from '@/features/reservation/date';

// 테스트끼리 예약이 겹치지 않게, 테스트마다 다른 날짜를 쓴다
export const daysLater = (days: number) => format(addDays(parseISO(getTodayInSeoul()), days), 'yyyy-MM-dd')

type Status = '예약 가능' | '선택' | '예약됨' | '지난 시간'

export const getSlot = (page: Page, room: string, time: string, status: Status) =>
  page.getByRole('button', { name: `${room} ${time} ${status}`, exact: true })

export const openDate = async (page: Page, date: string) => {
  await page.goto('/')
  await selectDate(page, date)
}

export const getDay = (page: Page, date: string) => page.getByRole('radio', { name: formatDate(date), exact: true })

// 달력을 그 날짜가 있는 달로 넘긴다
export const showMonth = async (page: Page, date: string) => {
  const heading = page.getByRole('heading', { name: /^\d+년 \d+월$/ })
  await expect(page.getByRole('button', { name: '인원 늘리기' })).toBeEnabled() // 방 정보를 받아 화면이 동작할 때까지 기다림

  const [year, month] = (await heading.innerText()).match(/\d+/g)!.map(Number)
  const target = parseISO(date)
  const diff = (target.getFullYear() - year) * 12 + (target.getMonth() + 1 - month)
  for (let i = 0; i < Math.abs(diff); i += 1) {
    await page.getByRole('button', { name: diff > 0 ? '다음 달' : '이전 달' }).click()
  }
  await expect(heading).toHaveText(format(target, 'yyyy년 M월'))
}

export const selectDate = async (page: Page, date: string) => {
  await showMonth(page, date)
  await getDay(page, date).check()
  await page.getByRole('button', { name: '다음', exact: true }).click()
  await expect(page.getByRole('region', { name: '시간표' })).toBeVisible()
}

export const selectRoom = (page: Page, room: string) => page.getByRole('radio', { name: room }).check()

// 시간을 고른 뒤 정보 입력 단계로 간다
export const goToUserInfo = async (page: Page) => {
  await page.getByRole('button', { name: '다음', exact: true }).click()
  await expect(page.getByRole('heading', { name: '예약자 정보를 입력해주세요' })).toBeVisible()
}

export const submitForm = async (page: Page, { name, phone }: { name: string, phone: string }) => {
  await page.getByLabel('이름').fill(name)
  await page.getByLabel('전화번호').fill(phone)
  await page.getByRole('button', { name: '예약하기' }).click()
}
