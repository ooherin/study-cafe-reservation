import { ReservationPayload } from "@/features/reservation/api";

export type ReservationStep = 'date' | 'time' | 'user_info' | 'done'

type Nullable<T> = { [Key in keyof T]: T[Key] | null }

// 아직 채워지지 않은 값은 null. 날짜와 인원은 기본값이 있어서 항상 있다
export interface ReservationContext extends Nullable<ReservationPayload> {
  reservation_date: string;
  party_size: number;
}

export const isReservationComplete = (context: ReservationContext): context is ReservationPayload => {
  return Object.values(context).every((value) => value !== null)
}
