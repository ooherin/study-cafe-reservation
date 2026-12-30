import StepLayout from "@/features/reservation/components/StepLayout";
import Timetable from "@/features/reservation/components/Timetable";
import { formatDate, formatTimeRange } from "@/features/reservation/date";
import { useReservationQuery } from "@/features/reservation/hooks/useReservationQuery";
import { useRoomsQuery } from "@/features/reservation/hooks/useRoomQuery";
import { useTimeSelection } from "@/features/reservation/hooks/useTimeSelection";
import { Selected } from "@/features/reservation/timeSelection";
import { isReservedTime } from "@/features/reservation/timeStatus";
import { Reservation } from "@/features/reservation/type";
import { useFunnelContext } from "@/app/hooks/useFunnel";

interface Props {
  onBack: () => void;
  onNext: (selected: Selected) => void;
}

const getInitialSelected = (roomId: number | null, hours: number[] | null, reservations?: Reservation[]): Selected | null => {
  if (roomId === null || hours === null || reservations === undefined) return null
  if (hours.some((hour) => isReservedTime(reservations, hour, roomId))) return null
  return { roomId, hours }
}

export default function TimeStep({ onBack, onNext }: Props) {
  const { reservation_date: date, party_size, room_id, hours } = useFunnelContext('reservation')
  const { data: reservations } = useReservationQuery(date)
  const selection = useTimeSelection(date, getInitialSelected(room_id, hours, reservations))
  const { selected } = selection
  const { data: rooms = [] } = useRoomsQuery()

  const selectedRoom = rooms.find((room) => room.id === selected?.roomId)

  return (
    <StepLayout
      stepNumber={2}
      title="방과 시간을 골라주세요"
      description={`${formatDate(date)} · ${party_size}명`}
      onBack={onBack}
      hint={selected ? `${selectedRoom?.name} ${formatTimeRange(selected.hours)}` : '이용할 시간을 모두 선택해주세요'}
      submitLabel="다음"
      isSubmitDisabled={selected === null}
      onSubmit={() => {
        if (selected !== null) onNext(selected)
      }}
    >
      <Timetable selection={selection} partySize={party_size} />
    </StepLayout>
  );
}
