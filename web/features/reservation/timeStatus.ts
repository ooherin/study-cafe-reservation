import { isPastTime } from "@/features/reservation/date";
import { isSelectedTime, Selected } from "@/features/reservation/timeSelection";
import { Reservation } from "@/features/reservation/type";

export type TimeStatus = 'reserved' | 'selected' | 'past' | 'available'

const toHour = (time: string) => Number(time.slice(0, 2)) // "10:00:00" → 10

const isReservedTime = (reservations: Reservation[], hour: number, roomId: number): boolean => {
  return reservations.some((r) =>
    r.room_id === roomId &&
    toHour(r.start_time) <= hour &&
    hour < toHour(r.end_time)
  )
}

interface TimeStatusParams {
  selected: Selected | null;
  reservations: Reservation[];
  date: string;
  hour: number;
  roomId: number;
  now: Date;
}

export const getTimeStatus = ({ selected, reservations, date, hour, roomId, now }: TimeStatusParams): TimeStatus => {
  if (isReservedTime(reservations, hour, roomId)) return 'reserved'
  if (isSelectedTime(selected, hour, roomId)) return 'selected' // 고른 뒤에 지난 시간이 돼도 해제할 수 있게 past보다 먼저 확인
  if (isPastTime(date, hour, now)) return 'past'
  return 'available'
}
