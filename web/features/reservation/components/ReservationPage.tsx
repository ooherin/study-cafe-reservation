'use client'

import DatePicker from "@/features/reservation/components/DatePicker";
import ReservationForm from "@/features/reservation/components/ReservationForm";
import Timetable from "@/features/reservation/components/Timetable";
import { useTimeSelection } from "@/features/reservation/hooks/useTimeSelection";
import { ReservationFormValues } from "@/features/reservation/formValidation";
import { useCreateReservation } from "@/features/reservation/hooks/useCreateReservation";
import { useRooms } from "../hooks/useRoom";

export default function ReservationPage({ initialDate }: { initialDate: string }) {
  const selection = useTimeSelection(initialDate)
  const roomsFetch = useRooms()
  const createReservation = useCreateReservation({ clearSelection: selection.clearSelection })

  const rooms = roomsFetch.status === 'success' ? roomsFetch.data : []
  const selectedRoom = rooms.find((room) => room.id === selection.selected?.roomId)

  const handleSubmit = (values: ReservationFormValues) => {
    const { date, selected } = selection
    if (selected == null) {
      alert('시간을 선택해주세요')
      return
    }

    createReservation.mutate({
      room_id: selected.roomId,
      reservation_date: date,
      hours: selected.hours,
      ...values,
    })
  }

  return (
    <main>
      <header className="page-header">
        <h1>스터디카페 예약</h1>
        <DatePicker date={selection.date} min={initialDate} onChange={selection.changeDate} />
      </header>

      <div className="layout">
        <Timetable selection={selection} />
        <div className="side">
          <ReservationForm
            room={selectedRoom}
            selection={selection}
            isSubmitting={createReservation.isPending}
            onSubmit={handleSubmit}
          >
            {createReservation.isSuccess && <p className="message success" role="status">예약했어요</p>}
            {createReservation.isError && <p className="message error" role="alert">{createReservation.error.message}</p>}
          </ReservationForm>
        </div>
      </div>
    </main>
  );
}
