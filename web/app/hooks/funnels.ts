import type { ReservationContext, ReservationStep } from "@/features/reservation/reservationFunnel";

export interface Funnels {
  reservation: { step: ReservationStep, context: ReservationContext };
}
