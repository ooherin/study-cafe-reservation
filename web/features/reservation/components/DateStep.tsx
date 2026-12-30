import DatePicker from "@/features/reservation/components/DatePicker";
import { useRoomsQuery } from "@/features/reservation/hooks/useRoomQuery";
import { useFunnelContext } from "@/app/hooks/useFunnel";
import { SubmitEvent, useState } from "react";

interface Props {
  min: string;
  onNext: (values: { date: string, partySize: number }) => void;
}

export default function DateStep({ min, onNext }: Props) {
  const { reservation_date, party_size } = useFunnelContext('reservation')
  const [date, setDate] = useState(reservation_date)
  const [partySize, setPartySize] = useState(party_size)

  const { data: rooms = [] } = useRoomsQuery()
  const maxPartySize = Math.max(...rooms.map((room) => room.capacity))

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    onNext({ date, partySize })
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>인원 선택</h2>
      <div className="stepper">
        <button
          type="button"
          aria-label="인원 줄이기"
          disabled={partySize <= 1}
          onClick={() => setPartySize((prev) => prev - 1)}
        >
          -
        </button>
        <span aria-live="polite">{partySize}명</span>
        <button
          type="button"
          aria-label="인원 늘리기"
          disabled={partySize >= maxPartySize}
          onClick={() => setPartySize((prev) => prev + 1)}
        >
          +
        </button>
      </div>

      <h2>날짜 선택</h2>
      <DatePicker date={date} min={min} onChange={setDate} />
      <button type="submit">다음</button>
    </form>
  );
}
