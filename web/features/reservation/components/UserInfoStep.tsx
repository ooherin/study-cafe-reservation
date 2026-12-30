import { useFunnelContext } from "@/app/hooks/useFunnel";
import { ConflictError, ReservationPayload } from "@/features/reservation/api";
import ReservationSummary from "@/features/reservation/components/ReservationSummary";
import StepLayout from "@/features/reservation/components/StepLayout";
import { FormErrors, getFormErrors } from "@/features/reservation/formValidation";
import { useCreateReservation } from "@/features/reservation/hooks/useCreateReservation";
import { SubmitEvent, useState } from "react";

interface Props {
    onBack: () => void;
    onNext: (reservation: ReservationPayload) => void;
}

export default function UserInfoStep({ onBack, onNext }: Props) {
    const { reservation_date, party_size, hours, room_id } = useFunnelContext('reservation')
    const { mutate, isPending, error } = useCreateReservation({ onReserved: onNext })
    const [errors, setErrors] = useState<FormErrors>({})

    // 시간 선택을 거쳐야 올 수 있는 단계라 실제로는 항상 값이 있음
    if (room_id === null || hours === null) return null

    const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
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
        <StepLayout
            stepNumber={3}
            title="예약자 정보를 입력해주세요"
            onBack={onBack}
            isBackDisabled={isPending}
            submitLabel={isPending ? '예약 중...' : '예약하기'}
            isSubmitDisabled={isPending}
            onSubmit={handleSubmit}
        >
            <ReservationSummary roomId={room_id} date={reservation_date} hours={hours} partySize={party_size} />
            <label className="field">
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
            <label className="field">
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
            {error && (
                <div className="message error" role="alert">
                    {error.message}
                    {error instanceof ConflictError && (
                        <button type="button" className="text-button" onClick={onBack}>시간 다시 선택하기</button>
                    )}
                </div>
            )}
        </StepLayout>
    );
}
