import Timetable from "@/features/reservation/components/Timetable";
import { formatTimeRange } from "@/features/reservation/date";
import { useReservationQuery } from "@/features/reservation/hooks/useReservationQuery";
import { useRoomsQuery } from "@/features/reservation/hooks/useRoomQuery";
import { useTimeSelection } from "@/features/reservation/hooks/useTimeSelection";
import { Selected } from "@/features/reservation/timeSelection";
import { isReservedTime } from "@/features/reservation/timeStatus";
import { Reservation } from "@/features/reservation/type";
import { useFunnelContext } from "@/app/hooks/useFunnel";

interface Props {
  onNext: (selected: Selected) => void;
}

const getInitialSelected = (roomId: number | null, hours: number[] | null, reservations?: Reservation[]): Selected | null => {
  if (roomId === null || hours === null || reservations === undefined) return null
  if (hours.some((hour) => isReservedTime(reservations, hour, roomId))) return null
  return { roomId, hours }
}

export default function TimeStep({ onNext }: Props) {
  const { reservation_date: date, party_size, room_id, hours } = useFunnelContext('reservation')
  const { data: reservations } = useReservationQuery(date)
  const selection = useTimeSelection(date, getInitialSelected(room_id, hours, reservations))
  const { selected } = selection
  const { data: rooms = [] } = useRoomsQuery()

  const selectedRoom = rooms.find((room) => room.id === selected?.roomId)

  const handleClickNext = () => {
    if (selected === null) {
      alert('시간을 선택해주세요')
      return
    }

    onNext(selected)
  }

  return (
    <div className="layout">
      <Timetable selection={selection} partySize={party_size} />
      <div className="side">
        <section className="card">
          <h2>선택한 시간</h2>
          <p className="summary">
            <strong>{selectedRoom?.name ?? '방 미선택'}</strong>
            <span>{date.slice(2)} {selected ? formatTimeRange(selected.hours) : '시간을 선택해주세요'}</span>
          </p>
          <button type="button" onClick={handleClickNext}>다음</button>
        </section>
      </div>
    </div>
  );
}
