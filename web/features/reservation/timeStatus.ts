import { isPastTime } from "@/features/reservation/date";
import { isSelectedTime, Selected } from "@/features/reservation/timeSelection";
import { Reservation } from "@/features/reservation/type";

export type TimeStatus = 'reserved' | 'selected' | 'past' | 'overCapacity' | 'available'

const toHour = (time: string) => Number(time.slice(0, 2)) // "10:00:00" → 10

export const isReservedTime = (reservations: Reservation[], hour: number, roomId: number): boolean => {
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
  isOverCapacity: boolean;
  now: Date;
}

export const getTimeStatus = ({ selected, reservations, date, hour, roomId, isOverCapacity, now }: TimeStatusParams): TimeStatus => {
  if (isPastTime(date, hour, now)) return 'past'
  if (isReservedTime(reservations, hour, roomId)) return 'reserved'
  if (isOverCapacity) return 'overCapacity'
  if (isSelectedTime(selected, hour, roomId)) return 'selected'
  return 'available'
}
