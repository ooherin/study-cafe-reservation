import { ConflictError, postReservations, ReservationPayload } from "@/features/reservation/api";
import { reservationsQueryKey } from "@/features/reservation/hooks/useReservationQuery";
import { useMutation, useQueryClient } from "@tanstack/react-query";

interface Props {
  onReserved: (reservation: ReservationPayload) => void;
}

export const useCreateReservation = ({ onReserved }: Props) => {
  const queryClient = useQueryClient()

  // 제출하는 화면에는 시간표가 없으므로, 화면에 없는 쿼리도 다시 불러오게 refetchType을 all로 둔다
  const refreshTimetable = (date: string) =>
    queryClient.invalidateQueries({ queryKey: reservationsQueryKey(date), refetchType: 'all' })

  return useMutation({
    mutationFn: postReservations,
    onSuccess: async (_, reservation) => {
      // 시간표를 먼저 갱신해서, 같은 날짜로 돌아왔을 때 예약한 칸이 '예약 가능'으로 보이지 않게 함
      await refreshTimetable(reservation.reservation_date)
      onReserved(reservation)
    },
    onError: async (error, { reservation_date }) => {
      // 다른 사람이 먼저 예약한 경우
      if (error instanceof ConflictError) await refreshTimetable(reservation_date)
    },
  })
}
