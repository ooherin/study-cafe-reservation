import { TZDate } from "@date-fns/tz";
import { format, parseISO } from "date-fns";
import { ko } from "date-fns/locale";

export const getTodayInSeoul = () => format(TZDate.tz('Asia/Seoul'), 'yyyy-MM-dd')

export const formatDate = (date: string) => format(parseISO(date), 'M월 d일 (E)', { locale: ko })

export const formatHour = (hour: number) => `${String(hour).padStart(2, '0')}:00`

export const isPastTime = (date: string, hour: number, now: Date) => {
  return new Date(`${date}T${formatHour(hour)}:00+09:00`) <= now
}

export const formatTimeRange = (hours: number[]) => {
  const first = hours[0]
  const last = hours[hours.length - 1]

  return `${formatHour(first)}~${formatHour(last + 1)}`
}
