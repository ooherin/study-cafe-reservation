import { formatDate, formatTimeRange } from "@/features/reservation/date";
import { useRoomsQuery } from "@/features/reservation/hooks/useRoomQuery";

interface Props {
  roomId: number;
  date: string;
  hours: number[];
  partySize: number;
  name?: string;
}

export default function ReservationSummary({ roomId, date, hours, partySize, name }: Props) {
  const { data: rooms = [] } = useRoomsQuery()
  const room = rooms.find(({ id }) => id === roomId)

  return (
    <dl className="summary">
      <div><dt>방</dt><dd>{room?.name}</dd></div>
      <div><dt>날짜</dt><dd>{formatDate(date)}</dd></div>
      <div><dt>시간</dt><dd>{formatTimeRange(hours)}</dd></div>
      <div><dt>인원</dt><dd>{partySize}명</dd></div>
      {name && <div><dt>예약자</dt><dd>{name}</dd></div>}
    </dl>
  );
}
