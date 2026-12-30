import { getBlockedMessage, isSelectedTime, Selected, toggleHour } from "@/features/reservation/timeSelection";
import { MouseEvent, useEffect, useRef, useState } from "react";

// 예약됐거나 지난 칸은 버튼이 disabled라 이벤트가 오지 않으므로, 여기서는 선택 여부만 다룬다
export const useTimeSelection = (initialDate: string) => {
  const [date, setDate] = useState(initialDate)
  const [selected, setSelected] = useState<Selected | null>(null)

  // 드래그 중이면 첫 칸에서 정해진 동작(선택/해제), 아니면 null
  const dragMode = useRef<'select' | 'deselect' | null>(null)

  useEffect(() => {
    // 시간표 밖에서 마우스를 떼도 드래그가 끝나게 window에 등록
    const endDrag = () => { dragMode.current = null }
    window.addEventListener('mouseup', endDrag)
    return () => window.removeEventListener('mouseup', endDrag)
  }, [])

  const handleClickTime = (hour: number, roomId: number) => {
    const blockedMessage = getBlockedMessage(selected, hour, roomId)

    if (blockedMessage != null) {
      alert(blockedMessage)
      return
    }

    setSelected((prev) => toggleHour(prev, hour, roomId))
  }

  const handleDragStart = (e: MouseEvent, hour: number, roomId: number) => {
    if (e.button !== 0) return // 왼쪽 버튼만

    if (getBlockedMessage(selected, hour, roomId) == null) {
      dragMode.current = isSelectedTime(selected, hour, roomId) ? 'deselect' : 'select'
    }

    handleClickTime(hour, roomId)
  }

  const handleDragEnter = (e: MouseEvent, hour: number, roomId: number) => {
    if (e.buttons !== 1) dragMode.current = null // 버튼을 이미 뗐으면 드래그 종료

    if (getBlockedMessage(selected, hour, roomId) != null) return

    // 이미 원하는 상태인 칸은 건너뛰어서, 되돌아가도 선택이 뒤집히지 않게 함
    const isSelected = isSelectedTime(selected, hour, roomId)
    const shouldToggle =
      (dragMode.current === 'select' && !isSelected) ||
      (dragMode.current === 'deselect' && isSelected)

    if (shouldToggle) handleClickTime(hour, roomId)
  }

  const clearSelection = () => setSelected(null)

  const changeDate = (nextDate: string) => {
    setDate(nextDate)
    clearSelection() // 다른 날짜에 이전 선택이 남지 않게 함
  }

  return { date, changeDate, selected, handleClickTime, handleDragStart, handleDragEnter, clearSelection }
}

export type TimeSelection = ReturnType<typeof useTimeSelection>
