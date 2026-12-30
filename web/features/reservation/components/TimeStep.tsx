import StepLayout from "@/features/reservation/components/StepLayout";
import Timetable from "@/features/reservation/components/Timetable";
import { formatDate, formatTimeRange } from "@/features/reservation/date";
import { useReservationQuery } from "@/features/reservation/hooks/useReservationQuery";
import { useRoomsQuery } from "@/features/reservation/hooks/useRoomQuery";
import { isReservedTime } from "@/features/reservation/timeStatus";
import { useFunnelContext } from "@/app/hooks/useFunnel";
import { useState } from "react";

interface Props {
  onBack: () => void;
  onNext: (values: { roomId: number, hours: number[] }) => void;
}

export default function TimeStep({ onBack, onNext }: Props) {
  const { reservation_date: date, party_size, room_id, hours: savedHours } = useFunnelContext('reservation')
  const [roomId, setRoomId] = useState(room_id)
  const [pickedHours, setPickedHours] = useState(savedHours ?? [])

  const { data: rooms = [] } = useRoomsQuery()
  const { data: reservations = [] } = useReservationQuery(date)

  const room = rooms.find(({ id }) => id === roomId) ?? rooms.find(({ capacity }) => capacity >= party_size)

  const isTaken = room !== undefined && pickedHours.some((hour) => isReservedTime(reservations, hour, room.id))
  const hours = isTaken ? [] : pickedHours

  const handleChangeRoom = (nextRoomId: number) => {
    setRoomId(nextRoomId)
    setPickedHours([])
  }

  return (
    <StepLayout
      stepNumber={2}
      title="방과 시간을 골라주세요"
      description={`${formatDate(date)} · ${party_size}명`}
      onBack={onBack}
      hint={hours.length > 0 ? `${room?.name} ${formatTimeRange(hours)}` : '이용할 시간을 모두 선택해주세요'}
      submitLabel="다음"
      isSubmitDisabled={hours.length === 0}
      onSubmit={() => {
        if (room) onNext({ roomId: room.id, hours })
      }}
    >
      <Timetable
        date={date}
        partySize={party_size}
        room={room}
        hours={hours}
        onChangeRoom={handleChangeRoom}
        onChangeHours={setPickedHours}
      />
    </StepLayout>
  );
}
