export type Selected = { roomId: number, hours: number[] }

export const isSelectedTime = (selected: Selected | null, hour: number, roomId: number): boolean => {
  return selected?.roomId === roomId && selected.hours.includes(hour)
}

// 선택하거나 해제할 수 없는 칸이면 이유를, 가능하면 null을 반환
export const getBlockedMessage = (selected: Selected | null, hour: number, roomId: number): string | null => {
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

export const toggleHour = (selected: Selected | null, hour: number, roomId: number): Selected | null => {
  if (!selected) return { roomId, hours: [hour] } // 처음 고름

  const nextHours = selected.hours.includes(hour)
    ? selected.hours.filter((h) => h !== hour)
    : [...selected.hours, hour].sort((a, b) => a - b)

  return nextHours.length > 0 ? { roomId, hours: nextHours } : null // 모두 해제하면 null
}
