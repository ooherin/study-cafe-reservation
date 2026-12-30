import { isPastTime } from "@/features/reservation/date";
import { Reservation } from "@/features/reservation/type";

export type TimeStatus = 'reserved' | 'selected' | 'past' | 'available'

const toHour = (time: string) => Number(time.slice(0, 2))

export const isReservedTime = (reservations: Reservation[], hour: number, roomId: number): boolean => {
  return reservations.some((r) =>
    r.room_id === roomId &&
    toHour(r.start_time) <= hour &&
    hour < toHour(r.end_time)
  )
}

interface TimeStatusParams {
  selectedHours: number[];
  reservations: Reservation[];
  date: string;
  hour: number;
  roomId: number;
  now: Date;
}

export const getTimeStatus = ({ selectedHours, reservations, date, hour, roomId, now }: TimeStatusParams): TimeStatus => {
  if (isPastTime(date, hour, now)) return 'past'
  if (isReservedTime(reservations, hour, roomId)) return 'reserved'
  if (selectedHours.includes(hour)) return 'selected'
  return 'available'
}
