import { Reservation, Room } from "@/features/reservation/type";

const API_URL = 'http://localhost:3000';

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