'use client'

import { useReservation } from "@/features/reservation/hooks/useReservation";
import { useRooms } from "@/features/reservation/hooks/useRoom";
import { Reservation, Room } from "@/features/reservation/type";
import { MouseEvent, useEffect, useRef, useState } from "react";

// 아래 예시 값을 실제 데이터로 바꾸면 돼요.
const HOURS = Array.from({ length: 13 }, (_, i) => i + 9); // 9시 ~ 21시 시작
const toHour = (time: string) => Number(time.slice(0, 2)); // "10:00:00" → 10

type TimeStatus = 'reserved' | 'selected' | 'available'

type Selected = { roomId: number, hours: number[] }

const isReservedTime = (reservations: Reservation[], roomId: number, hour: number) => {
  return reservations.some((r) => {
    return r.room_id === roomId &&
      toHour(r.start_time) <= hour &&
      toHour(r.end_time) > hour
  })
}

const getBlockedMessage = (selected: Selected | null, hour: number, roomId: number): string | null => {
  if (selected == null) return null

  if (selected.roomId !== roomId) return '방은 하나씩만 예약이 가능합니다.'

  const first = selected.hours[0]
  const last = selected.hours[selected.hours.length - 1]
  const consecutiveTime = hour === first - 1 || hour === last + 1

  if (selected.hours.includes(hour) && (hour !== first && hour !== last)) {
    return '예약 취소는 끝 시간대부터 가능합니다'
  }

  if (!selected.hours.includes(hour) && consecutiveTime === false) {
    return '띄어진 시간에는 예약이 불가능합니다.'
  }
  return null
}

const getTimeStatus = (selected: Selected | null, reservations: Reservation[], room: Room, hour: number): TimeStatus => {
  const isReserved = isReservedTime(reservations, room.id, hour)
  const isSelected = selected?.roomId === room.id && selected.hours.includes(hour)

  return isReserved ? 'reserved' : isSelected ? 'selected' : 'available'
}

const SLOT_LABEL: Record<TimeStatus, string> = { reserved: '예약됨', selected: '선택', available: '예약 가능' };

const formatHour = (hour: number) => `${String(hour).padStart(2, '0')}:00`;

export default function Timetable() {
  const { fetchState: roomsFetch, rooms } = useRooms()
  const { fetchState: reservationsFetch, reservations } = useReservation(new Date().toLocaleDateString('sv-SE'))

  const [selected, setSelected] = useState<Selected | null>(null)

  // 드래그 중이면 첫 칸에서 정해진 동작(선택/해제), 아니면 null
  const dragMode = useRef<'select' | 'deselect' | null>(null)

  useEffect(() => {
    // 시간표 밖에서 마우스를 떼도 드래그가 끝나게 window에 등록
    const endDrag = () => { dragMode.current = null }
    window.addEventListener('mouseup', endDrag)
    return () => window.removeEventListener('mouseup', endDrag)
  }, [])

  if (roomsFetch.status === 'loading' || reservationsFetch.status === 'loading') return <div>로딩중입니다</div>

  if (roomsFetch.status === 'error' || reservationsFetch.status === 'error') return <div>에러</div>

  const handleClickTime = (hour: number, roomId: number) => {
    const blockedMessage = getBlockedMessage(selected, hour, roomId)

    if (blockedMessage != null) {
      alert(blockedMessage)
      return
    }

    setSelected((prev) => {
      if (!prev) return { roomId, hours: [hour] } // 처음 고름

      const nextHour = prev.hours.includes(hour)
        ? prev.hours.filter((h) => h !== hour)
        : [...prev.hours, hour].sort((a, b) => a - b)

      return nextHour.length > 0 ? { roomId, hours: nextHour } : null // 모두 해제하면 null
    })
  }

  const handleDragStart = (e: MouseEvent, timeStatus: TimeStatus, hour: number, roomId: number) => {

    if (e.button !== 0) return // 왼쪽 버튼만

    if (getBlockedMessage(selected, hour, roomId) == null) {
      dragMode.current = timeStatus === 'selected' ? 'deselect' : 'select'
    }

    handleClickTime(hour, roomId)
  }

  const handleDragEnter = (e: MouseEvent, timeStatus: TimeStatus, hour: number, roomId: number) => {
    if (e.buttons !== 1) dragMode.current = null // 버튼을 이미 뗐으면 드래그 종료

    if (getBlockedMessage(selected, hour, roomId)) return

    // 이미 원하는 상태인 칸은 건너뛰어서, 되돌아가도 선택이 뒤집히지 않게 함
    const shouldToggle =
      (dragMode.current === 'select' && timeStatus === 'available') ||
      (dragMode.current === 'deselect' && timeStatus === 'selected')

    if (shouldToggle) handleClickTime(hour, roomId)
  }

  return (
    <section className="schedule" aria-label="룸별 시간표">
      <ul className="legend">
        <li><span className="swatch" />예약 가능</li>
        <li><span className="swatch selected" />선택</li>
        <li><span className="swatch reserved" />예약됨</li>
      </ul>

      <table className="timetable">
        <thead>
          <tr>
            <th scope="col">시간</th>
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
              <th scope="row">{formatHour(hour)}</th>
              {rooms.map((room) => {
                const timeStatus = getTimeStatus(selected, reservations, room, hour)

                return (
                  <td key={room.id}>
                    <button
                      type="button"
                      className={timeStatus === 'available' ? 'slot' : `slot ${timeStatus}`}
                      aria-label={`${room.name} ${formatHour(hour)} ${SLOT_LABEL[timeStatus]}`}
                      disabled={timeStatus === 'reserved'}
                      onMouseDown={(e) => handleDragStart(e, timeStatus, hour, room.id)}
                      onMouseEnter={(e) => handleDragEnter(e, timeStatus, hour, room.id)}
                      onClick={(e) => {
                        // 마우스는 onMouseDown이 처리하므로 키보드(Enter, Space)일 때만 실행
                        if (e.detail === 0) handleClickTime(hour, room.id)
                      }}
                    >
                      {timeStatus !== 'available' && SLOT_LABEL[timeStatus]}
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
