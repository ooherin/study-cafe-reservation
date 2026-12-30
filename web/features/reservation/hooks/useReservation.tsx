import { getReservations } from "@/features/reservation/api"
import { FetchState, Reservation } from "@/features/reservation/type"
import { useQuery } from "@tanstack/react-query"

export const reservationsQueryKey = (date: string) => ['reservations', date]

export const useReservation = (date: string): FetchState<Reservation[]> => {
    const { data, error } = useQuery({
        queryKey: reservationsQueryKey(date),
        queryFn: () => getReservations(date),
    })

    // 다시 불러오는 중이거나 실패해도, 이미 받은 데이터가 있으면 계속 보여줌
    if (data) return { status: 'success', data }
    if (error) return { status: 'error', reason: error.message }
    return { status: 'loading' }
}
