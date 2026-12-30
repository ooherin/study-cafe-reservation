import { ReservationPayload } from "@/features/reservation/api";
import ReservationSummary from "@/features/reservation/components/ReservationSummary";
import StepLayout from "@/features/reservation/components/StepLayout";

interface Props {
  reservation: ReservationPayload;
  onRestart: () => void;
}

export default function DoneStep({ reservation, onRestart }: Props) {
  return (
    <StepLayout title="예약했어요" submitLabel="새로 예약하기" onSubmit={onRestart}>
      <ReservationSummary
        roomId={reservation.room_id}
        date={reservation.reservation_date}
        hours={reservation.hours}
        partySize={reservation.party_size}
        name={reservation.name}
      />
    </StepLayout>
  );
}
