import { useFunnelContext } from "@/app/hooks/useFunnel";
import { ConflictError, ReservationPayload } from "@/features/reservation/api";
import { formatTimeRange } from "@/features/reservation/date";
import { FormErrors, getFormErrors } from "@/features/reservation/formValidation";
import { useCreateReservation } from "@/features/reservation/hooks/useCreateReservation";
import { useRoomsQuery } from "@/features/reservation/hooks/useRoomQuery";
import { SubmitEvent, useState } from "react";

interface Props {
    onBack: () => void;
    onNext: (reservation: ReservationPayload) => void;
}

export default function UserInfoStep({ onBack, onNext }: Props) {
    const { reservation_date, party_size, hours, room_id } = useFunnelContext('reservation')
    const { mutate, isPending, error } = useCreateReservation({ onReserved: onNext })
    const [errors, setErrors] = useState<FormErrors>({})
    const { data: rooms = [] } = useRoomsQuery()

    // 시간 선택을 거쳐야 올 수 있는 단계라 실제로는 항상 값이 있음
    if (room_id === null || hours === null) return null

    const room = rooms.find(({ id }) => id === room_id)

    const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()

        const formData = new FormData(e.currentTarget)
        const values = {
            name: String(formData.get('name')).trim(),
            phone_number: String(formData.get('phone_number')).trim(),
        }

        const nextErrors = getFormErrors(values)
        setErrors(nextErrors)
        if (nextErrors.name || nextErrors.phone_number) return

        mutate({
            room_id,
            reservation_date,
            hours,
            party_size,
            ...values,
        })
    }

    return (
        <form className="card" onSubmit={handleSubmit}>
            <h2>예약하기</h2>
            <p className="summary">
                <strong>{room?.name}</strong>
                <span>{reservation_date.slice(2)} {formatTimeRange(hours)}</span>
            </p>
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
            {error && <p className="message error" role="alert">{error.message}</p>}
            {error instanceof ConflictError && <button type="button" onClick={onBack}>시간 다시 선택하기</button>}
            <button type="submit" disabled={isPending}>{isPending ? '예약 중...' : '예약하기'}</button>
        </form>
    );
}
