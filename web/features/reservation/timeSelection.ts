export const getBlockedMessage = (hours: number[], hour: number): string | null => {
  if (hours.length === 0) return null

  const first = hours[0]
  const last = hours[hours.length - 1]
  const consecutiveTime = hour === first - 1 || hour === last + 1

  if (hours.includes(hour) && (hour !== first && hour !== last)) {
    return '예약 취소는 끝 시간대부터 가능합니다'
  }

  if (!hours.includes(hour) && consecutiveTime === false) {
    return '띄어진 시간에는 예약이 불가능합니다.'
  }

  return null
}

export const toggleHour = (hours: number[], hour: number): number[] => {
  return hours.includes(hour)
    ? hours.filter((h) => h !== hour)
    : [...hours, hour].sort((a, b) => a - b)
}
