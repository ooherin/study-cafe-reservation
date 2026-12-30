import { formatTimeRange } from "@/features/reservation/date";
import { FormErrors, getFormErrors, ReservationFormValues } from "@/features/reservation/formValidation";
import { TimeSelection } from "@/features/reservation/hooks/useTimeSelection";
import { Room } from "@/features/reservation/type";
import { SubmitEvent, useState } from "react";

interface Props {
  room?: Room;
  selection: TimeSelection;
  isSubmitting: boolean;
  onSubmit: (values: ReservationFormValues) => void;
  children?: React.ReactNode;
}

export default function ReservationForm({ room, selection, isSubmitting, onSubmit, children }: Props) {
  const { date, selected } = selection
  const [errors, setErrors] = useState<FormErrors>({})

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()

    const formData = new FormData(e.currentTarget)
    const values = {
      party_size: Number(formData.get('party_size')),
      name: String(formData.get('name')).trim(),
      phone_number: String(formData.get('phone_number')).trim(),
    }

    const nextErrors = getFormErrors(values)
    setErrors(nextErrors)
    if (nextErrors.name || nextErrors.phone_number) return

    onSubmit(values)
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>예약하기</h2>
      <p className="summary">
        <strong>{room?.name ?? '방 미선택'}</strong>
        <span>{date.slice(2)} {selected ? formatTimeRange(selected.hours) : '시간을 선택해주세요'}</span>
      </p>
      <label>
        인원
        <input name="party_size" type="number" min={1} max={room?.capacity} defaultValue={2} required />
      </label>
      <label>
        이름
        <input
          name="name"
          autoComplete="name"
          maxLength={20}
          aria-required
          aria-invalid={errors.name != null}
          onChange={() => setErrors((prev) => ({ ...prev, name: undefined }))}
        />
        {errors.name && <span className="field-error" role="alert">{errors.name}</span>}
      </label>
      <label>
        전화번호
        <input
          name="phone_number"
          type="tel"
          autoComplete="tel"
          placeholder="010-1234-5678"
          aria-required
          aria-invalid={errors.phone_number != null}
          onChange={() => setErrors((prev) => ({ ...prev, phone_number: undefined }))}
        />
        {errors.phone_number && <span className="field-error" role="alert">{errors.phone_number}</span>}
      </label>
      {children}
      <button type="submit" disabled={isSubmitting}>{isSubmitting ? '예약 중...' : '예약하기'}</button>
    </form>
  );
}
