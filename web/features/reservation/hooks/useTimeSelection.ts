import { getBlockedMessage, toggleHour } from "@/features/reservation/timeSelection";
import { MouseEvent, useEffect, useRef } from "react";

interface Props {
  hours: number[];
  onChange: (hours: number[]) => void;
}

export const useTimeSelection = ({ hours, onChange }: Props) => {
  const dragMode = useRef<'select' | 'deselect' | null>(null)

  useEffect(() => {
    const endDrag = () => { dragMode.current = null }
    window.addEventListener('mouseup', endDrag)
    return () => window.removeEventListener('mouseup', endDrag)
  }, [])

  const handleClickTime = (hour: number) => {
    const blockedMessage = getBlockedMessage(hours, hour)

    if (blockedMessage != null) {
      alert(blockedMessage)
      return
    }

    onChange(toggleHour(hours, hour))
  }

  const handleDragStart = (e: MouseEvent, hour: number) => {
    if (e.button !== 0) return

    if (getBlockedMessage(hours, hour) == null) {
      dragMode.current = hours.includes(hour) ? 'deselect' : 'select'
    }

    handleClickTime(hour)
  }

  const handleDragEnter = (e: MouseEvent, hour: number) => {
    if (e.buttons !== 1) dragMode.current = null

    if (getBlockedMessage(hours, hour) != null) return

    const isSelected = hours.includes(hour)
    const shouldToggle =
      (dragMode.current === 'select' && !isSelected) ||
      (dragMode.current === 'deselect' && isSelected)

    if (shouldToggle) handleClickTime(hour)
  }

  return { handleClickTime, handleDragStart, handleDragEnter }
}
