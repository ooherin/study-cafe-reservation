import { ConflictError, postReservations } from "@/features/reservation/api";
import { reservationsQueryKey } from "@/features/reservation/hooks/useReservationQuery";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useCreateReservation = ({ clearSelection }: { clearSelection: () => void }) => {
  const queryClient = useQueryClient()

  // 시간표를 먼저 갱신하고 선택을 비워서, 예약한 칸이 잠깐 '예약 가능'으로 보이지 않게 함
  const refreshTimetable = async (date: string) => {
    await queryClient.invalidateQueries({ queryKey: reservationsQueryKey(date) })
    clearSelection()
  }

  return useMutation({
    mutationFn: postReservations,
    onSuccess: (_, { reservation_date }) => refreshTimetable(reservation_date),
    onError: (error, { reservation_date }) => {
      // 다른 사람이 먼저 예약한 경우
      if (error instanceof ConflictError) return refreshTimetable(reservation_date)
    },
  })
}
