import { getRooms } from "@/features/reservation/api"
import { useQuery } from "@tanstack/react-query"

export const useRooms = () => {
    return useQuery({
        queryKey: ['rooms'],
        queryFn: getRooms,
    })
}
