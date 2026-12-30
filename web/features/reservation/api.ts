import { Reservation, Room } from "@/features/reservation/type";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

export const getRooms = async (): Promise<Room[]> => {
    const response = await fetch(`${API_URL}/rooms`)

    /* 404나 500를 잡을 때 사용 */
    if (response.ok === false) {
        throw new Error('방 정보를 불러오지 못했습니다')
    }

    return response.json()
}

export const getReservations = async (date: string): Promise<Reservation[]> => {
    const response = await fetch(`${API_URL}/reservations?date=${date}`)

    if (response.ok === false) {
        throw new Error('예약 정보를 불러오지 못했습니다.')
    }

    return response.json()
}

export interface ReservationPayload {
    room_id: number, reservation_date: string, hours: number[], party_size: number, name: string, phone_number: string
}

// 이미 예약된 시간이라 실패한 경우 (409)
export class ConflictError extends Error { }

export const postReservations = async (payload: ReservationPayload) => {
    const response = await fetch(`${API_URL}/reservations`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json; charset=utf-8',
        },
        body: JSON.stringify(payload)
    })

    if (response.ok === false) {
        const body = await response.json().catch(() => null) // 응답이 JSON이 아닐 수도 있음
        if (response.status === 409) throw new ConflictError(body?.message ?? '이미 예약된 시간이에요.')
        if (response.status < 500 && body?.message) throw new Error(body.message)
        throw new Error('예약이 실패했습니다.')
    }

    return response.json()
}