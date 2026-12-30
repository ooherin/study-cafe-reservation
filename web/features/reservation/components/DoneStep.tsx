import { ReservationPayload } from "@/features/reservation/api";
import { formatTimeRange } from "@/features/reservation/date";
import { useRoomsQuery } from "@/features/reservation/hooks/useRoomQuery";

interface Props {
  reservation: ReservationPayload;
  onRestart: () => void;
}

export default function DoneStep({ reservation, onRestart }: Props) {
  const { data: rooms = [] } = useRoomsQuery()
  const room = rooms.find(({ id }) => id === reservation.room_id)

  return (
    <section className="card">
      <h2>예약 완료</h2>
      <p className="message success" role="status">예약했어요</p>
      <p className="summary">
        <strong>{room?.name}</strong>
        <span>{reservation.reservation_date} {formatTimeRange(reservation.hours)}</span>
        <span>{reservation.name} · {reservation.party_size}명</span>
      </p>
      <button type="button" onClick={onRestart}>새로 예약하기</button>
    </section>
  );
}
