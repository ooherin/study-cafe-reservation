import { expect, Page } from '@playwright/test';
import { addDays, format, parseISO } from 'date-fns';
import { getTodayInSeoul } from '@/features/reservation/date';

// 테스트끼리 예약이 겹치지 않게, 테스트마다 다른 날짜를 쓴다
export const daysLater = (days: number) => format(addDays(parseISO(getTodayInSeoul()), days), 'yyyy-MM-dd')

type Status = '예약 가능' | '선택' | '예약됨' | '지난 시간'

export const getSlot = (page: Page, room: string, time: string, status: Status) =>
  page.getByRole('button', { name: `${room} ${time} ${status}`, exact: true })

export const openDate = async (page: Page, date: string) => {
  await page.goto('/')
  await expect(page.getByRole('table')).toBeVisible()
  await page.getByLabel('날짜').fill(date)
  await expect(page.getByRole('table')).toBeVisible()
}

export const submitForm = async (page: Page, { name, phone }: { name: string, phone: string }) => {
  await page.getByLabel('이름').fill(name)
  await page.getByLabel('전화번호').fill(phone)
  await page.getByRole('button', { name: '예약하기' }).click()
}
