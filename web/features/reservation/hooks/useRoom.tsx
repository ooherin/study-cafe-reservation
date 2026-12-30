import { getRooms } from "@/features/reservation/api"
import { FetchState, Room } from "@/features/reservation/type"
import { useQuery } from "@tanstack/react-query"

export const useRooms = (): FetchState<Room[]> => {
    const { data, error } = useQuery({
        queryKey: ['rooms'],
        queryFn: getRooms,
    })

    // 다시 불러오는 중이거나 실패해도, 이미 받은 데이터가 있으면 계속 보여줌
    if (data) return { status: 'success', data }
    if (error) return { status: 'error', reason: error.message }
    return { status: 'loading' }
}
