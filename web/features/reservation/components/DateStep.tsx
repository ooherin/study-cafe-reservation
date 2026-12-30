import Calendar from "@/features/reservation/components/Calendar";
import StepLayout from "@/features/reservation/components/StepLayout";
import { useRooms } from "@/features/reservation/hooks/useRoom";
import { useFunnelContext } from "@/app/hooks/useFunnel";
import { useState } from "react";

interface Props {
  min: string;
  onNext: (values: { date: string, partySize: number }) => void;
}

export default function DateStep({ min, onNext }: Props) {
  const { reservation_date, party_size } = useFunnelContext('reservation')
  const [date, setDate] = useState(reservation_date)
  const [partySize, setPartySize] = useState(party_size)

  const { data: rooms = [] } = useRooms()
  const maxPartySize = Math.max(...rooms.map((room) => room.capacity)) // 방 정보가 없으면 -Infinity라 늘릴 수 없음

  return (
    <StepLayout
      stepNumber={1}
      title="인원과 날짜를 골라주세요"
      submitLabel="다음"
      onSubmit={() => onNext({ date, partySize })}
    >
      <div className="party-size">
        <h2>인원</h2>
        <div className="stepper">
          <button
            type="button"
            className="icon-button"
            aria-label="인원 줄이기"
            disabled={partySize <= 1}
            onClick={() => setPartySize((prev) => prev - 1)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M6 12h12" />
            </svg>
          </button>
          <span aria-live="polite">{partySize}명</span>
          <button
            type="button"
            className="icon-button"
            aria-label="인원 늘리기"
            disabled={partySize >= maxPartySize}
            onClick={() => setPartySize((prev) => prev + 1)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M6 12h12M12 6v12" />
            </svg>
          </button>
        </div>
      </div>

      <Calendar date={date} min={min} onChange={setDate} />
    </StepLayout>
  );
}
