'use client'

import { formatHour } from "@/features/reservation/date";
import { useNow } from "@/features/reservation/hooks/useNow";
import { useReservation } from "@/features/reservation/hooks/useReservation";
import { useRooms } from "@/features/reservation/hooks/useRoom";
import { TimeSelection } from "@/features/reservation/hooks/useTimeSelection";
import { getTimeStatus, TimeStatus } from "@/features/reservation/timeStatus";

const HOURS = Array.from({ length: 13 }, (_, i) => i + 9); // 9시 ~ 21시 시작

const STATUS_LABEL: Record<TimeStatus, string> = {
  reserved: '예약됨',
  selected: '선택',
  past: '지난 시간',
  overCapacity: '인원 초과',
  available: '예약 가능',
};

type Props = { selection: TimeSelection, partySize: number }

export default function Timetable({ selection, partySize }: Props) {
  const { date, selected, handleClickTime, handleDragStart, handleDragEnter } = selection
  const now = useNow()
  const roomsQuery = useRooms()
  const reservationsQuery = useReservation(date)

  // isError와 달리, 이미 받은 데이터가 있으면 다시 불러오다 실패해도 시간표를 계속 보여줌
  if (roomsQuery.isLoadingError) return <div>{roomsQuery.error.message}</div>
  if (reservationsQuery.isLoadingError) return <div>{reservationsQuery.error.message}</div>

  if (!roomsQuery.data || !reservationsQuery.data) return <div>로딩중입니다</div>

  const rooms = roomsQuery.data
  const reservations = reservationsQuery.data

  return (
    <section className="schedule" aria-label="룸별 시간표">
      <ul className="legend">
        <li><span className="swatch" />예약 가능</li>
        <li><span className="swatch selected" />선택</li>
        <li><span className="swatch reserved" />예약됨</li>
        <li><span className="swatch past" />지난 시간·인원 초과</li>
      </ul>

      <table className="timetable">
        <thead>
          <tr>
            {rooms.map((room) => (
              <th scope="col" key={room.id}>
                {room.name}
                <small>최대 {room.capacity}명</small>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {HOURS.map((hour) => (
            <tr key={hour}>
              {rooms.map((room) => {
                const timeStatus = getTimeStatus({
                  selected, reservations, date, hour, roomId: room.id, isOverCapacity: partySize > room.capacity, now,
                })

                return (
                  <td key={room.id}>
                    <button
                      type="button"
                      className={timeStatus === 'available' ? 'slot' : `slot ${timeStatus}`}
                      aria-label={`${room.name} ${formatHour(hour)} ${STATUS_LABEL[timeStatus]}`}
                      disabled={timeStatus !== 'available' && timeStatus !== 'selected'}
                      onMouseDown={(e) => handleDragStart(e, hour, room.id)}
                      onMouseEnter={(e) => handleDragEnter(e, hour, room.id)}
                      onClick={(e) => {
                        // 마우스는 onMouseDown이 처리하므로 키보드(Enter, Space)일 때만 실행
                        if (e.detail === 0) handleClickTime(hour, room.id)
                      }}
                    >
                      {formatHour(hour)}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
