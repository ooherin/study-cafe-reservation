'use client'

import { formatHour } from "@/features/reservation/date";
import { useNow } from "@/features/reservation/hooks/useNow";
import { useReservationQuery } from "@/features/reservation/hooks/useReservationQuery";
import { useRoomsQuery } from "@/features/reservation/hooks/useRoomQuery";
import { useTimeSelection } from "@/features/reservation/hooks/useTimeSelection";
import { getTimeStatus, TimeStatus } from "@/features/reservation/timeStatus";
import { Room } from "@/features/reservation/type";

const HOURS = Array.from({ length: 13 }, (_, i) => i + 9);

const STATUS_LABEL: Record<TimeStatus, string> = {
  reserved: '예약됨',
  selected: '선택',
  past: '지난 시간',
  available: '예약 가능',
};

interface Props {
  date: string;
  partySize: number;
  room?: Room;
  hours: number[];
  onChangeRoom: (roomId: number) => void;
  onChangeHours: (hours: number[]) => void;
}

export default function Timetable({ date, partySize, room, hours, onChangeRoom, onChangeHours }: Props) {
  const { handleClickTime, handleDragStart, handleDragEnter } = useTimeSelection({ hours, onChange: onChangeHours })
  const now = useNow()
  const roomsQuery = useRoomsQuery()
  const reservationsQuery = useReservationQuery(date)

  // isError와 달리, 이미 받은 데이터가 있으면 다시 불러오다 실패해도 시간표를 계속 보여줌
  if (roomsQuery.isLoadingError) return <p role="alert">{roomsQuery.error.message}</p>
  if (reservationsQuery.isLoadingError) return <p role="alert">{reservationsQuery.error.message}</p>

  if (!roomsQuery.data || !reservationsQuery.data) return <p>시간표를 불러오고 있어요</p>

  const rooms = roomsQuery.data
  const reservations = reservationsQuery.data

  if (!room) return <p>{partySize}명이 이용할 수 있는 방이 없어요</p>

  return (
    <>
      <fieldset className="rooms" aria-label="방">
        {rooms.map(({ id, name, capacity }) => (
          <label className="room" key={id}>
            <input
              type="radio"
              name="room"
              checked={id === room.id}
              disabled={capacity < partySize}
              onChange={() => onChangeRoom(id)}
            />
            {name}
            <small>최대 {capacity}명</small>
          </label>
        ))}
      </fieldset>

      <section className="slots" aria-label="시간표">
        {HOURS.map((hour) => {
          const timeStatus = getTimeStatus({ selectedHours: hours, reservations, date, hour, roomId: room.id, now })

          return (
            <button
              key={hour}
              type="button"
              className={`slot ${timeStatus}`}
              aria-label={`${room.name} ${formatHour(hour)} ${STATUS_LABEL[timeStatus]}`}
              disabled={timeStatus === 'reserved' || timeStatus === 'past'}
              onMouseDown={(e) => handleDragStart(e, hour)}
              onMouseEnter={(e) => handleDragEnter(e, hour)}
              onClick={(e) => {
                if (e.detail === 0) handleClickTime(hour)
              }}
            >
              {formatHour(hour)}
              {timeStatus === 'reserved' && <small>예약됨</small>}
            </button>
          );
        })}
      </section>
    </>
  );
}
