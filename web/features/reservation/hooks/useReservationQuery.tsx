import { getReservations } from "@/features/reservation/api"
import { useQuery } from "@tanstack/react-query"

export const reservationsQueryKey = (date: string) => ['reservations', date]

export const useReservationQuery = (date: string) => {
    return useQuery({
        queryKey: reservationsQueryKey(date),
        queryFn: () => getReservations(date),
    })
}
