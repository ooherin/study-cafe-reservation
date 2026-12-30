import { ReservationPayload } from "@/features/reservation/api";

export type ReservationStep = 'date' | 'time' | 'user_info' | 'done'

type Nullable<T> = { [Key in keyof T]: T[Key] | null }

export interface ReservationContext extends Nullable<ReservationPayload> {
  reservation_date: string;
  party_size: number;
}

export const isReservationComplete = (context: ReservationContext): context is ReservationPayload => {
  return Object.values(context).every((value) => value !== null)
}
