import { TZDate } from "@date-fns/tz";
import { format, parseISO } from "date-fns";
import { ko } from "date-fns/locale";

// 한국 시간 기준 오늘 날짜를 "YYYY-MM-DD"로 반환
export const getTodayInSeoul = () => format(TZDate.tz('Asia/Seoul'), 'yyyy-MM-dd')

// "2026-12-31" → "12월 31일 (목)"
export const formatDate = (date: string) => format(parseISO(date), 'M월 d일 (E)', { locale: ko })

// 9 → "09:00"
export const formatHour = (hour: number) => `${String(hour).padStart(2, '0')}:00`

// 이미 시작한 시간인지 확인. 사용자의 시간대와 상관없이 한국 시간으로 비교
export const isPastTime = (date: string, hour: number, now: Date) => {
  return new Date(`${date}T${formatHour(hour)}:00+09:00`) <= now
}

// [14, 15] → "14:00~16:00" (한 칸이 1시간이라 끝나는 시간은 마지막 칸 + 1)
export const formatTimeRange = (hours: number[]) => {
  const first = hours[0]
  const last = hours[hours.length - 1]

  return `${formatHour(first)}~${formatHour(last + 1)}`
}
