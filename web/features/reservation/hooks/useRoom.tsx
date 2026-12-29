'use client'

import { getRooms } from "@/features/reservation/api"
import { Room } from "@/features/reservation/type"
import { useEffect, useState } from "react"

type FetchState = { status: 'loading' } | { status: 'idle' } | { status: "error", reason: string } | { status: 'success', }
export const useRooms = () => {
    const [fetchState, setFetchState] = useState<FetchState>({ status: 'idle' })
    const [rooms, setRooms] = useState<Room[]>([])

    useEffect(() => {
        const initializeRooms = async () => {
            setFetchState({ status: "loading" })
            try {
                const data = await getRooms();
                setRooms(data)
                setFetchState({ status: 'success' })
            } catch (error) {
                if (error instanceof Error) {
                    setFetchState({ status: 'error', reason: error.message })
                    return;
                }

                throw new Error()
            }

        }

        initializeRooms()
    }, [])


    return {
        fetchState, rooms
    }
}