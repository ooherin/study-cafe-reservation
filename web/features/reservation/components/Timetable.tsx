'use client'

import { formatHour } from "@/features/reservation/date";
import { useNow } from "@/features/reservation/hooks/useNow";
import { useReservation } from "@/features/reservation/hooks/useReservation";
import { useRooms } from "@/features/reservation/hooks/useRoom";
import { TimeSelection } from "@/features/reservation/hooks/useTimeSelection";
import { getTimeStatus, TimeStatus } from "@/features/reservation/timeStatus";
import { useState } from "react";

const HOURS = Array.from({ length: 13 }, (_, i) => i + 9); // 9시 ~ 21시 시작

const STATUS_LABEL: Record<TimeStatus, string> = {
  reserved: '예약됨',
  selected: '선택',
  past: '지난 시간',
  available: '예약 가능',
};

type Props = { selection: TimeSelection, partySize: number }

export default function Timetable({ selection, partySize }: Props) {
  const { date, selected, handleClickTime, handleDragStart, handleDragEnter, clearSelection } = selection
  const [roomId, setRoomId] = useState(selected?.roomId)
  const now = useNow()
  const roomsQuery = useRooms()
  const reservationsQuery = useReservation(date)

  // isError와 달리, 이미 받은 데이터가 있으면 다시 불러오다 실패해도 시간표를 계속 보여줌
  if (roomsQuery.isLoadingError) return <p role="alert">{roomsQuery.error.message}</p>
  if (reservationsQuery.isLoadingError) return <p role="alert">{reservationsQuery.error.message}</p>

  if (!roomsQuery.data || !reservationsQuery.data) return <p>시간표를 불러오고 있어요</p>

  const rooms = roomsQuery.data
  const reservations = reservationsQuery.data

  // 아직 고르지 않았으면 인원이 들어갈 수 있는 첫 번째 방
  const room = rooms.find(({ id }) => id === roomId) ?? rooms.find(({ capacity }) => capacity >= partySize)
  if (!room) return <p>{partySize}명이 이용할 수 있는 방이 없어요</p>

  const handleChangeRoom = (nextRoomId: number) => {
    setRoomId(nextRoomId)
    clearSelection() // 방은 하나만 예약할 수 있어서, 다른 방의 선택을 남기지 않음
  }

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
              onChange={() => handleChangeRoom(id)}
            />
            {name}
            <small>최대 {capacity}명</small>
          </label>
        ))}
      </fieldset>

      <section className="slots" aria-label="시간표">
        {HOURS.map((hour) => {
          const timeStatus = getTimeStatus({ selected, reservations, date, hour, roomId: room.id, now })

          return (
            <button
              key={hour}
              type="button"
              className={`slot ${timeStatus}`}
              aria-label={`${room.name} ${formatHour(hour)} ${STATUS_LABEL[timeStatus]}`}
              disabled={timeStatus === 'reserved' || timeStatus === 'past'}
              onMouseDown={(e) => handleDragStart(e, hour, room.id)}
              onMouseEnter={(e) => handleDragEnter(e, hour, room.id)}
              onClick={(e) => {
                // 마우스는 onMouseDown이 처리하므로 키보드(Enter, Space)일 때만 실행
                if (e.detail === 0) handleClickTime(hour, room.id)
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
