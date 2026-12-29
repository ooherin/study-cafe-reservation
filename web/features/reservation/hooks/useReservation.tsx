import { getReservations } from "@/features/reservation/api"
import { Reservation } from "@/features/reservation/type"
import { useEffect, useState } from "react"

type FetchState = { status: 'loading' } | { status: 'idle' } | { status: "error", reason: string } | { status: 'success', }

export const useReservation = (date: string) => {
    const [reservations, setReservations] = useState<Reservation[]>([])
    const [fetchState, setFetchState] = useState<FetchState>({ status: 'idle' })


    useEffect(() => {
        const initializeReservations = async () => {
            setFetchState({ status: "loading" })
            try {
                const data = await getReservations(date);
                setReservations(data)
                setFetchState({ status: 'success' })
            } catch (error) {
                if (error instanceof Error) {
                    setFetchState({ status: 'error', reason: error.message })
                    return;
                }

                throw new Error()
            }

        }
        initializeReservations()
    }, [date])

    return { fetchState, reservations }
}