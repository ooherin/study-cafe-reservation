import type { ReservationContext, ReservationStep } from "@/features/reservation/reservationFunnel";

// 퍼널 이름마다 단계와 컨텍스트의 타입을 정한다. 퍼널을 추가하면 여기에도 추가한다
export interface Funnels {
  reservation: { step: ReservationStep, context: ReservationContext };
}
