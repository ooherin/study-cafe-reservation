'use client'

import { useFunnel } from "@/app/hooks/useFunnel";
import DateStep from "@/features/reservation/components/DateStep";
import DoneStep from "@/features/reservation/components/DoneStep";
import TimeStep from "@/features/reservation/components/TimeStep";
import UserInfoStep from "@/features/reservation/components/UserInfoStep";
import { getTodayInSeoul } from "@/features/reservation/date";
import { isReservationComplete } from "@/features/reservation/reservationFunnel";

export default function ReservationPage() {
  const currentStep = useFunnel('reservation', {
    initialStep: 'date',
    initialContext: {
      reservation_date: getTodayInSeoul(),
      party_size: 2,
      room_id: null,
      hours: null,
      name: null,
      phone_number: null,
    },
    funnels: {
      date: ({ goTo }) => (
        <DateStep
          min={getTodayInSeoul()}
          onNext={({ date, partySize }) => goTo('time', {
            reservation_date: date, party_size: partySize, room_id: null, hours: null,
          })}
        />
      ),
      time: ({ goTo, goBack }) => (
        <TimeStep
          onBack={goBack}
          onNext={({ roomId, hours }) => goTo('user_info', { room_id: roomId, hours })}
        />
      ),
      user_info: ({ goTo, goBack }) => (
        <UserInfoStep
          onBack={goBack}
          onNext={(reservation) => goTo('done', reservation, { replace: true })}
        />
      ),
      done: ({ context, goTo }) => isReservationComplete(context) && (
        <DoneStep reservation={context} onRestart={() => goTo('date', {}, { replace: true })} />
      ),
    },
  })

  return (
    <main className="funnel">{currentStep}</main>
  );
}
