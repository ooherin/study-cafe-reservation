import { getBlockedMessage, isSelectedTime, Selected, toggleHour } from "@/features/reservation/timeSelection";
import { MouseEvent, useEffect, useRef, useState } from "react";

export const useTimeSelection = (date: string, initialSelected: Selected | null) => {
  const [selected, setSelected] = useState(initialSelected)

  const dragMode = useRef<'select' | 'deselect' | null>(null)

  useEffect(() => {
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
    if (e.button !== 0) return

    if (getBlockedMessage(selected, hour, roomId) == null) {
      dragMode.current = isSelectedTime(selected, hour, roomId) ? 'deselect' : 'select'
    }

    handleClickTime(hour, roomId)
  }

  const handleDragEnter = (e: MouseEvent, hour: number, roomId: number) => {
    if (e.buttons !== 1) dragMode.current = null

    if (getBlockedMessage(selected, hour, roomId) != null) return

    const isSelected = isSelectedTime(selected, hour, roomId)
    const shouldToggle =
      (dragMode.current === 'select' && !isSelected) ||
      (dragMode.current === 'deselect' && isSelected)

    if (shouldToggle) handleClickTime(hour, roomId)
  }

  const clearSelection = () => setSelected(null)

  return { date, selected, handleClickTime, handleDragStart, handleDragEnter, clearSelection }
}

export type TimeSelection = ReturnType<typeof useTimeSelection>
