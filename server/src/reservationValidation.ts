export type ReservationBody = {
    room_id: number;
    reservation_date: string;
    hours: number[]; // 예약할 칸의 시작 시각, [14, 15] → 14:00~16:00
    party_size: number;
    name: string;
    phone_number: string
}

const OPEN_HOUR = 9
const CLOSE_HOUR = 22

// web/features/reservation/formValidation.ts와 같은 규칙
const NAME_PATTERN = /^[가-힣a-zA-Z]+( [가-힣a-zA-Z]+)*$/
const PHONE_PATTERN = /^010-?\d{4}-?\d{4}$/

// 9 → "09:00"
export const toTime = (hour: number) => `${String(hour).padStart(2, '0')}:00`

// "2027-02-30"처럼 없는 날짜도 걸러냄
export const isValidDate = (date: unknown): date is string => {
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false

    const parsed = new Date(`${date}T00:00:00Z`)
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(date)
}

// 문제가 있으면 메시지를, 없으면 null을 반환
export const getReservationError = (body: Partial<ReservationBody> | null | undefined, now: Date): string | null => {
    const { room_id, reservation_date, hours, party_size, name, phone_number } = body ?? {}

    if (!Number.isInteger(room_id)) return '방을 선택해주세요'
    if (!isValidDate(reservation_date)) return '날짜를 확인해주세요'

    if (!Array.isArray(hours) || hours.length === 0 || !hours.every(Number.isInteger)) return '예약할 시간을 선택해주세요'
    if (!hours.every((hour, i) => hour === hours[0] + i)) return '연속된 시간만 예약할 수 있어요'
    if (hours[0] < OPEN_HOUR || hours[0] + hours.length > CLOSE_HOUR) return '09:00~22:00에만 예약할 수 있어요'

    // 서버의 시간대와 상관없이 한국 시간으로 비교
    if (new Date(`${reservation_date}T${toTime(hours[0])}:00+09:00`) <= now) return '지난 시간은 예약할 수 없어요'

    if (!Number.isInteger(party_size) || Number(party_size) < 1) return '인원은 1명 이상이어야 해요'

    if (typeof name !== 'string' || name.length < 2 || name.length > 20 || !NAME_PATTERN.test(name)) {
        return '이름은 한글이나 영문으로 2~20자로 입력해주세요'
    }
    if (typeof phone_number !== 'string' || !PHONE_PATTERN.test(phone_number)) {
        return '전화번호는 010-1234-5678 형식으로 입력해주세요'
    }

    return null
}
